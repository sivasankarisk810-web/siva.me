import React, { useCallback, useEffect, useRef, useState } from 'react';
import { pickNextHomeScene } from './data/defaults.js';
import {
  clearLocalDraft,
  fetchPublishedStore,
  getPublishedMeta,
  loadStore,
  saveStore,
  setPublishedMeta,
} from './utils/storage.js';
import { PublicPortfolio } from './components/PublicPortfolio.jsx';
import { AdminDashboard } from './components/AdminDashboard.jsx';
import { Toast } from './components/UI.jsx';

export default function App() {
  const [store, setStoreRaw] = useState(loadStore);
  // Selected ONCE per fresh visit / page reload; stays consistent while navigating between sections!
  const [sessionHomeScene] = useState(() => pickNextHomeScene(true));
  const [route, setRoute] = useState(() => window.location.hash);
  const [toast, setToast] = useState(null);
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(() => Boolean(getPublishedMeta().dirty));
  const toastTimer = useRef(null);

  const notify = useCallback((message, type = 'info') => {
    setToast({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  // Track edits made inside Admin Studio / Quick Photo modal so we don't accidentally overwrite local drafts
  const setStore = useCallback(updater => {
    setStoreRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const meta = getPublishedMeta();
      setPublishedMeta({ ...meta, dirty: true, lastEditedAt: new Date().toISOString() });
      setHasUnpublishedChanges(true);
      return next;
    });
  }, []);

  useEffect(() => {
    const ok = saveStore(store);
    if (!ok) {
      notify('Could not save settings to browser storage (quota exceeded).', 'error');
    }
  }, [store, notify]);

  // Sync with live published public/portfolio-data.json for all visitors!
  useEffect(() => {
    let active = true;
    fetchPublishedStore().then(published => {
      if (!active || !published) return;
      const meta = getPublishedMeta();
      const publishedAt = published.publishedAt || '';
      const isNewerPublish = publishedAt && publishedAt !== meta.lastSeenPublishedAt;

      // Apply live published data when:
      // 1) Visitor has no local edits (every normal visitor on another phone/laptop!), OR
      // 2) A brand-new published version was deployed after the user's last local edit.
      const newerThanDraft =
        isNewerPublish && (!meta.lastEditedAt || publishedAt > meta.lastEditedAt);

      if (!meta.dirty || newerThanDraft) {
        setStoreRaw(published);
        saveStore(published);
        setPublishedMeta({
          lastSeenPublishedAt: publishedAt,
          dirty: false,
          lastEditedAt: null,
        });
        setHasUnpublishedChanges(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const syncWithLive = useCallback(async () => {
    const published = await fetchPublishedStore();
    clearLocalDraft();
    if (published) {
      setStoreRaw(published);
      saveStore(published);
      setPublishedMeta({
        lastSeenPublishedAt: published.publishedAt || '',
        dirty: false,
        lastEditedAt: null,
      });
      setHasUnpublishedChanges(false);
      notify('Synced with live published portfolio (matches what everyone sees).', 'success');
    } else {
      notify('Could not fetch live portfolio-data.json.', 'error');
    }
  }, [notify]);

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
          hasUnpublishedChanges={hasUnpublishedChanges}
          onMarkPublished={() => {
            const meta = getPublishedMeta();
            setPublishedMeta({ ...meta, dirty: false });
            setHasUnpublishedChanges(false);
          }}
          onSyncWithLive={syncWithLive}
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
