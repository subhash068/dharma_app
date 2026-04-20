import { useEffect, useState } from 'react';
import { onSnapshot, collection, query, orderBy } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';

export function ModerationQueue() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'moderation_queue'), orderBy('created_at', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.status === 'pending');
      setQueue(rows);
    });
    return () => unsub();
  }, []);

  const applyModeration = async (item, approve) => {
    setLoading(true);
    setError('');
    try {
      const moderateContent = httpsCallable(functions, 'moderateContent');
      await moderateContent({
        queueId: item.id,
        action: approve ? 'approve' : 'reject',
        rejectionReason: approve ? undefined : 'Rejected by admin from dashboard',
      });
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      {error ? <article className="card error">{error}</article> : null}
      <section className="grid">
        {queue.map((item) => (
          <article className="card" key={item.id}>
            <strong>{item.type || 'content'}</strong>
            <pre>{JSON.stringify(item.proposed_data || {}, null, 2)}</pre>
            <div className="row">
              <button disabled={loading} onClick={() => applyModeration(item, true)}>Approve</button>
              <button className="warn" disabled={loading} onClick={() => applyModeration(item, false)}>
                Reject
              </button>
            </div>
          </article>
        ))}
        {queue.length === 0 ? <article className="card">No pending items in moderation queue.</article> : null}
      </section>
    </section>
  );
}