import { useEffect, useState } from 'react';
import { onSnapshot, collection } from 'firebase/firestore';
import { db } from '../firebase';

export function UsersView() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  return (
    <section className="grid">
      {users.map((u) => (
        <article className="card" key={u.id}>
          <p><strong>{u.email || 'No email'}</strong></p>
          <p>Role: {u.role || 'unknown'}</p>
          <p>UID: {u.id}</p>
        </article>
      ))}
    </section>
  );
}