import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';

const storyContentFields = ['language', 'summary', 'moral', 'content'];
const storyLanguages = ['en', 'hi', 'ta', 'te', 'kn', 'ml'];

const contentConfig = {
  Stories: {
    collectionName: 'stories_metadata',
    fields: ['title', 'category', 'age_group', 'tags'],
  },
  Rituals: {
    collectionName: 'rituals',
    fields: ['title', 'age_group'],
  },
  Festivals: {
    collectionName: 'festivals',
    fields: ['name', 'date'],
  },
};

function normalizeDraft(active, draft) {
  const next = { ...draft };
  if (active === 'Stories') {
    const rawTags = draft.tags || [];
    next.tags = Array.isArray(rawTags)
      ? rawTags.map((x) => String(x).trim()).filter(Boolean)
      : String(rawTags)
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);
  }
  return next;
}

function validateContent(active, draft, storyDraft) {
  const errors = {};

  const requireText = (key, label) => {
    if (!String(draft[key] || '').trim()) errors[key] = `${label} is required.`;
  };

  if (active === 'Stories') {
    requireText('title', 'Title');
    requireText('category', 'Category');
    requireText('age_group', 'Age group');

    const tags = Array.isArray(draft.tags) ? draft.tags : [];
    if (tags.length === 0) errors.tags = 'Add at least one tag.';

    if (!String(storyDraft.language || '').trim()) errors.language = 'Language is required.';
    if (!storyLanguages.includes(storyDraft.language || '')) {
      errors.language = 'Select a valid language.';
    }
    if (!String(storyDraft.summary || '').trim()) errors.summary = 'Summary is required.';
    if (!String(storyDraft.moral || '').trim()) errors.moral = 'Moral is required.';
    if (!String(storyDraft.content || '').trim()) errors.content = 'Story content is required.';
  }

  if (active === 'Rituals') {
    requireText('title', 'Title');
    requireText('age_group', 'Age group');
  }

  if (active === 'Festivals') {
    requireText('name', 'Name');
    requireText('date', 'Date');
  }

  return errors;
}

export function ContentManager({ active, currentUser }) {
  const config = contentConfig[active];
  const isStoryTab = active === 'Stories';
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState({ tags: [] });
  const [storyDraft, setStoryDraft] = useState({ language: 'en' });
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [tagInput, setTagInput] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    const q = query(collection(db, config.collectionName), orderBy('created_at', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setItems(rows);
    });
    return () => unsub();
  }, [config.collectionName]);

  const resetForm = () => {
    setDraft({ tags: [] });
    setStoryDraft({ language: 'en' });
    setEditingId(null);
    setFieldErrors({});
    setTagInput('');
    setPreviewMode(false);
  };

  const addTag = () => {
    const value = tagInput.trim();
    if (!value) return;

    setDraft((prev) => {
      const existing = Array.isArray(prev.tags) ? prev.tags : [];
      if (existing.includes(value)) return prev;
      return { ...prev, tags: [...existing, value] };
    });
    setTagInput('');
    setFieldErrors((prev) => ({ ...prev, tags: undefined }));
  };

  const removeTag = (tag) => {
    setDraft((prev) => ({
      ...prev,
      tags: (Array.isArray(prev.tags) ? prev.tags : []).filter((x) => x !== tag),
    }));
  };

  const startEdit = async (item) => {
    setEditingId(item.id);
    setFieldErrors({});
    setDraft({
      ...item,
      tags: Array.isArray(item.tags) ? item.tags : [],
    });

    if (isStoryTab) {
      const contentDoc = await getDoc(doc(db, 'stories_content', item.id));
      const contentData = contentDoc.data() || {};
      setStoryDraft({
        language: contentData.language || 'en',
        summary: contentData.summary || '',
        moral: contentData.moral || '',
        content: contentData.content || '',
      });
    }
  };

  const saveItem = async () => {
    const errors = validateContent(active, draft, storyDraft);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const cleanedDraft = normalizeDraft(active, draft);

      if (isStoryTab) {
        const storyId = editingId ?? doc(collection(db, 'stories_metadata')).id;
        const metadataPayload = {
          ...cleanedDraft,
          id: storyId,
          updated_at: serverTimestamp(),
          updated_by: currentUser.uid,
          ...(editingId ? {} : { created_at: serverTimestamp() }),
        };

        const contentPayload = {
          ...storyDraft,
          id: storyId,
          story_id: storyId,
          updated_at: serverTimestamp(),
          updated_by: currentUser.uid,
          ...(editingId ? {} : { created_at: serverTimestamp() }),
        };

        await setDoc(doc(db, 'stories_metadata', storyId), metadataPayload, { merge: true });
        await setDoc(doc(db, 'stories_content', storyId), contentPayload, { merge: true });

        await addDoc(collection(db, 'audit_logs'), {
          action: editingId ? 'update' : 'create',
          target_collection: 'stories_metadata+stories_content',
          target_doc_id: storyId,
          performed_by: currentUser.uid,
          created_at: serverTimestamp(),
        });
      } else if (editingId) {
        await updateDoc(doc(db, config.collectionName, editingId), {
          ...cleanedDraft,
          updated_at: serverTimestamp(),
          updated_by: currentUser.uid,
        });

        await addDoc(collection(db, 'audit_logs'), {
          action: 'update',
          target_collection: config.collectionName,
          target_doc_id: editingId,
          performed_by: currentUser.uid,
          created_at: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, config.collectionName), {
          ...cleanedDraft,
          created_at: serverTimestamp(),
          updated_at: serverTimestamp(),
          updated_by: currentUser.uid,
        });

        await addDoc(collection(db, 'audit_logs'), {
          action: 'create',
          target_collection: config.collectionName,
          performed_by: currentUser.uid,
          created_at: serverTimestamp(),
        });
      }

      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (id) => {
    if (isStoryTab) {
      await deleteDoc(doc(db, 'stories_metadata', id));
      await deleteDoc(doc(db, 'stories_content', id));
    } else {
      await deleteDoc(doc(db, config.collectionName, id));
    }

    await addDoc(collection(db, 'audit_logs'), {
      action: 'delete',
      target_collection: isStoryTab ? 'stories_metadata+stories_content' : config.collectionName,
      target_doc_id: id,
      performed_by: currentUser.uid,
      created_at: serverTimestamp(),
    });

    if (editingId === id) {
      resetForm();
    }
  };

  return (
    <section>
      <article className="card">
        <h3>{editingId ? `Edit ${active.slice(0, -1)}` : `Add ${active.slice(0, -1)}`}</h3>
        <div className="form-grid">
          {isStoryTab ? (
            <div className="row full-width">
              <button type="button" className={!previewMode ? 'active-toggle' : ''} onClick={() => setPreviewMode(false)}>
                Editor
              </button>
              <button type="button" className={previewMode ? 'active-toggle' : ''} onClick={() => setPreviewMode(true)}>
                Preview
              </button>
            </div>
          ) : null}

          {isStoryTab && previewMode ? (
            <article className="card full-width preview">
              <h4>{draft.title || 'Story title preview'}</h4>
              <p><strong>Category:</strong> {draft.category || '-'}</p>
              <p><strong>Age Group:</strong> {draft.age_group || '-'}</p>
              <p><strong>Language:</strong> {storyDraft.language || '-'}</p>
              <p><strong>Tags:</strong> {(Array.isArray(draft.tags) ? draft.tags : []).join(', ') || '-'}</p>
              <p><strong>Summary:</strong> {storyDraft.summary || '-'}</p>
              <p><strong>Moral:</strong> {storyDraft.moral || '-'}</p>
              <pre>{storyDraft.content || 'Story content preview...'}</pre>
            </article>
          ) : null}

          {!previewMode ? (
            <>
          {config.fields.map((field) => {
            if (isStoryTab && field === 'tags') {
              const tags = Array.isArray(draft.tags) ? draft.tags : [];
              return (
                <div key={field} className="tag-editor full-width">
                  <label>Tags</label>
                  <div className="row">
                    <input
                      placeholder="Add tag and press Add"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTag();
                        }
                      }}
                    />
                    <button type="button" onClick={addTag}>Add</button>
                  </div>
                  <div className="chips">
                    {tags.map((tag) => (
                      <button type="button" className="chip" key={tag} onClick={() => removeTag(tag)}>
                        {tag} x
                      </button>
                    ))}
                  </div>
                  {fieldErrors.tags ? <p className="error small">{fieldErrors.tags}</p> : null}
                </div>
              );
            }

            return (
              <div key={field} className="full-width">
                <input
                  placeholder={field}
                  value={draft[field] || ''}
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, [field]: e.target.value }));
                    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
                  }}
                />
                {fieldErrors[field] ? <p className="error small">{fieldErrors[field]}</p> : null}
              </div>
            );
          })}

          {isStoryTab ? (
            <>
              <div className="full-width">
                <label>language</label>
                <select
                  value={storyDraft.language || 'en'}
                  onChange={(e) => {
                    setStoryDraft((prev) => ({ ...prev, language: e.target.value }));
                    setFieldErrors((prev) => ({ ...prev, language: undefined }));
                  }}
                >
                  {storyLanguages.map((lang) => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
                {fieldErrors.language ? <p className="error small">{fieldErrors.language}</p> : null}
              </div>

              {storyContentFields.filter((x) => x !== 'language').map((field) => (
                field === 'content' ? (
                  <div key={field} className="full-width">
                    <textarea
                      rows={6}
                      placeholder={field}
                      value={storyDraft[field] || ''}
                      onChange={(e) => {
                        setStoryDraft((prev) => ({ ...prev, [field]: e.target.value }));
                        setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
                      }}
                    />
                    <p className="hint">{String(storyDraft[field] || '').length} chars</p>
                    {fieldErrors[field] ? <p className="error small">{fieldErrors[field]}</p> : null}
                  </div>
                ) : (
                  <div key={field} className="full-width">
                    <input
                      placeholder={field}
                      value={storyDraft[field] || ''}
                      onChange={(e) => {
                        setStoryDraft((prev) => ({ ...prev, [field]: e.target.value }));
                        setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
                      }}
                    />
                    <p className="hint">{String(storyDraft[field] || '').length} chars</p>
                    {fieldErrors[field] ? <p className="error small">{fieldErrors[field]}</p> : null}
                  </div>
                )
              ))}
            </>
          ) : null}
            </>
          ) : null}

          <div className="row full-width">
            <button onClick={saveItem} disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update' : 'Save'}</button>
            {editingId ? <button onClick={resetForm}>Cancel</button> : null}
          </div>
        </div>
      </article>

      <section className="grid">
        {items.map((item) => (
          <article className="card" key={item.id}>
            <pre>{JSON.stringify(item, null, 2)}</pre>
            <div className="row">
              <button onClick={() => startEdit(item)}>Edit</button>
              <button className="warn" onClick={() => removeItem(item.id)}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </section>
  );
}
