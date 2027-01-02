import React, { useCallback, useEffect, useRef, useState } from 'react';

interface VersionInfo {
  version: string;
  builtAt?: string;
}

export const PwaUpdateBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [updateWaiting, setUpdateWaiting] = useState<ServiceWorker | null>(null);
  const [newVersionId, setNewVersionId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const loadedVersionRef = useRef<string | null>(null);
  const refreshingRef = useRef(false);

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

    let registration: ServiceWorkerRegistration | undefined;

    const handleControllerChange = () => {
      if (refreshingRef.current) return;
      refreshingRef.current = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    const checkVersionJson = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data: VersionInfo = await res.json();
        if (!data?.version) return;
        if (!loadedVersionRef.current) {
          loadedVersionRef.current = data.version;
        } else if (data.version !== loadedVersionRef.current) {
          setNewVersionId(data.version);
          setDismissed(false);
        }
      } catch {
        // Offline or dev — ignore silently
      }
    };

    const registerSw = async () => {
      try {
        registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        if (registration.waiting) {
          setUpdateWaiting(registration.waiting);
        }
        registration.addEventListener('updatefound', () => {
          const installing = registration?.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateWaiting(installing);
              setDismissed(false);
            }
          });
        });
      } catch {
        // SW registration optional — never block the app
      }
    };

    registerSw();
    checkVersionJson();

    const checkForUpdates = () => {
      registration?.update().catch(() => {});
      checkVersionJson();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdates();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    const interval = window.setInterval(checkForUpdates, 30 * 60 * 1000);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.clearInterval(interval);
    };
  }, []);

  const handleRefresh = useCallback(() => {
    if (updateWaiting) {
      updateWaiting.postMessage({ type: 'SKIP_WAITING' });
      // Fallback reload in case controllerchange doesn't fire quickly
      window.setTimeout(() => {
        if (!refreshingRef.current) {
          refreshingRef.current = true;
          window.location.reload();
        }
      }, 800);
      return;
    }
    window.location.reload();
  }, [updateWaiting]);

  const showUpdate = (Boolean(updateWaiting) || Boolean(newVersionId)) && !dismissed;

  if (!isOffline && !showUpdate) return null;

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 flex flex-col gap-2 max-w-[calc(100vw-2rem)]">
      {isOffline && (
        <div
          role="status"
          className="px-3.5 py-2 rounded-full bg-amber-950/90 border border-amber-500/50 text-amber-200 text-xs font-medium shadow-xl backdrop-blur-md flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
          <span>Offline Mode · using cached data</span>
        </div>
      )}

      {showUpdate && (
        <div
          role="alert"
          className="px-3.5 py-2.5 rounded-2xl bg-slate-900/95 border border-neon-blue/60 text-slate-100 text-xs shadow-2xl backdrop-blur-md flex items-center gap-2.5 flex-wrap sm:flex-nowrap"
        >
          <span className="w-2 h-2 rounded-full bg-neon-blue animate-pulse shrink-0" />
          <span className="font-medium">
            New version available{newVersionId ? ` (${newVersionId})` : ''}
          </span>
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={handleRefresh}
              className="px-3 py-1 rounded-lg bg-neon-blue hover:bg-blue-600 text-white font-semibold transition-colors whitespace-nowrap"
            >
              Refresh to Update
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss update notice"
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Later
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
