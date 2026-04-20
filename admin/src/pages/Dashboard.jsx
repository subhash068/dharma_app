import { useMemo } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { ContentManager } from '../components/ContentManager';
import { ModerationQueue } from '../components/ModerationQueue';
import { UsersView } from '../components/UsersView';

const tabs = ['Stories', 'Rituals', 'Festivals', 'AI Moderation', 'Users'];

export function Dashboard({ active, setActive, currentUser }) {
  const activeContentTab = useMemo(() => ['Stories', 'Rituals', 'Festivals'].includes(active), [active]);

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>Roots Admin</h1>
        {tabs.map((t) => (
          <button key={t} className={active === t ? 'active' : ''} onClick={() => setActive(t)}>
            {t}
          </button>
        ))}
        <button onClick={() => signOut(auth)}>Sign Out</button>
      </aside>

      <main className="content">
        <header>
          <h2>{active}</h2>
          <p>Manage child-safe cultural content with approval workflows.</p>
        </header>

        {activeContentTab ? <ContentManager active={active} currentUser={currentUser} /> : null}
        {active === 'AI Moderation' ? <ModerationQueue /> : null}
        {active === 'Users' ? <UsersView /> : null}
      </main>
    </div>
  );
}