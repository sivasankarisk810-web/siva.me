import React, { useCallback, useEffect, useRef, useState } from 'react';
import { pickNextHomeScene } from './data/defaults.js';
import { loadStore, saveStore } from './utils/storage.js';
import { PublicPortfolio } from './components/PublicPortfolio.jsx';
import { AdminDashboard } from './components/AdminDashboard.jsx';
import { Toast } from './components/UI.jsx';

export default function App() {
  const [store, setStore] = useState(loadStore);
  // Selected ONCE per fresh visit / page reload; stays consistent while navigating between sections!
  const [sessionHomeScene] = useState(() => pickNextHomeScene(true));
  const [route, setRoute] = useState(() => window.location.hash);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = useCallback((message, type = 'info') => {
    setToast({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    const ok = saveStore(store);
    if (!ok) {
      notify('Could not save settings to browser storage (quota exceeded).', 'error');
    }
  }, [store, notify]);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const isAdmin = route === '#/admin' || route.startsWith('#/admin/');

  return (
    <>
      {isAdmin ? (
        <AdminDashboard
          store={store}
          setStore={setStore}
          onNotify={notify}
          sessionHomeScene={sessionHomeScene}
        />
      ) : (
        <PublicPortfolio
          store={store}
          setStore={setStore}
          onNotify={notify}
          sessionHomeScene={sessionHomeScene}
        />
      )}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
