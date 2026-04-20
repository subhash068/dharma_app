import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { getDoc, doc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { LoginCard } from './components/LoginCard';
import { Dashboard } from './pages/Dashboard';

export default function App() {
  const [active, setActive] = useState('Stories');
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [verifyingRole, setVerifyingRole] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (!user) {
        setIsAdmin(false);
        setVerifyingRole(false);
        return;
      }

      setVerifyingRole(true);
      const profile = await getDoc(doc(db, 'users', user.uid));
      setIsAdmin(profile.data()?.role === 'admin');
      setVerifyingRole(false);
    });

    return () => unsub();
  }, []);

  if (!currentUser) {
    return <LoginCard />;
  }

  if (verifyingRole) {
    return <div className="auth-shell"><article className="card auth-card">Verifying admin role...</article></div>;
  }

  if (!isAdmin) {
    return (
      <div className="auth-shell">
        <article className="card auth-card">
          <h2>Access denied</h2>
          <p>This account is signed in but does not have `admin` role.</p>
          <button onClick={() => signOut(auth)}>Sign Out</button>
        </article>
      </div>
    );
  }

  return <Dashboard active={active} setActive={setActive} currentUser={currentUser} />;
}