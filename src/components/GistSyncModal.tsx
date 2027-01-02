import React, { useState } from 'react';

interface GistSyncModalProps {
  onClose: () => void;
  getWorkspacePayload: () => Record<string, any>;
  onRestorePayload: (data: Record<string, any>) => void;
  onShowToast: (msg: string) => void;
}

const GIST_TOKEN_KEY = 'ai_universe_gist_token';
const GIST_ID_KEY = 'ai_universe_gist_id';
const GIST_FILENAME = 'neural-atlas-workspace.json';

export const GistSyncModal: React.FC<GistSyncModalProps> = ({
  onClose,
  getWorkspacePayload,
  onRestorePayload,
  onShowToast,
}) => {
  const [token, setToken] = useState(() => localStorage.getItem(GIST_TOKEN_KEY) || '');
  const [gistId, setGistId] = useState(() => localStorage.getItem(GIST_ID_KEY) || '');
  const [busy, setBusy] = useState<'push' | 'pull' | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const saveCreds = (t: string, id: string) => {
    localStorage.setItem(GIST_TOKEN_KEY, t.trim());
    localStorage.setItem(GIST_ID_KEY, id.trim());
  };

  const handlePush = async () => {
    const cleanToken = token.trim();
    if (!cleanToken) {
      setStatusMsg('Paste a GitHub token with "gist" scope first.');
      return;
    }
    setBusy('push');
    setStatusMsg(null);
    try {
      const content = JSON.stringify(getWorkspacePayload(), null, 2);
      const cleanId = gistId.trim();
      const url = cleanId ? `https://api.github.com/gists/${cleanId}` : 'https://api.github.com/gists';
      const method = cleanId ? 'PATCH' : 'POST';
      const body = cleanId
        ? { files: { [GIST_FILENAME]: { content } } }
        : {
            description: 'Neural Atlas Workspace Sync (private)',
            public: false,
            files: { [GIST_FILENAME]: { content } },
          };

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${cleanToken}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
      const data = await res.json();
      const newId = data.id || cleanId;
      setGistId(newId);
      saveCreds(cleanToken, newId);
      setStatusMsg(`Pushed workspace to private Gist (${newId.slice(0, 8)}…)`);
      onShowToast('Synced workspace to private GitHub Gist');
    } catch (err: any) {
      setStatusMsg(`Push failed: ${err?.message || 'Check token permissions (needs gist scope)'}`);
    } finally {
      setBusy(null);
    }
  };

  const handlePull = async () => {
    const cleanToken = token.trim();
    const cleanId = gistId.trim();
    if (!cleanToken || !cleanId) {
      setStatusMsg('Enter both your GitHub token and Gist ID to pull.');
      return;
    }
    setBusy('pull');
    setStatusMsg(null);
    try {
      const res = await fetch(`https://api.github.com/gists/${cleanId}`, {
        headers: {
          Authorization: `Bearer ${cleanToken}`,
          Accept: 'application/vnd.github+json',
        },
      });
      if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
      const data = await res.json();
      const file = data.files?.[GIST_FILENAME];
      if (!file?.content) throw new Error(`${GIST_FILENAME} not found in Gist`);
      const parsed = JSON.parse(file.content);
      saveCreds(cleanToken, cleanId);
      onRestorePayload(parsed);
      setStatusMsg('Pulled & restored workspace from GitHub Gist.');
    } catch (err: any) {
      setStatusMsg(`Pull failed: ${err?.message || 'Could not read Gist'}`);
    } finally {
      setBusy(null);
    }
  };

  const handleClearCreds = () => {
    localStorage.removeItem(GIST_TOKEN_KEY);
    localStorage.removeItem(GIST_ID_KEY);
    setToken('');
    setGistId('');
    setStatusMsg('Cleared stored Gist token & ID from this browser.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="GitHub Gist Cloud Sync"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        className="glass-panel bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto overscroll-contain space-y-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-start gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">☁ Multi-Device Gist Sync</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Zero-backend sync using a private GitHub Gist. Your token stays strictly in this browser&apos;s localStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              GitHub Personal Access Token (gist scope)
            </label>
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="ghp_... or github_pat_..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono text-white outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Gist ID (leave blank on first push to create)
            </label>
            <input
              type="text"
              value={gistId}
              onChange={e => setGistId(e.target.value)}
              placeholder="Auto-filled after first Push..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 font-mono text-white outline-none focus:border-neon-blue"
            />
          </div>
        </div>

        {statusMsg && (
          <p className="text-xs px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200">
            {statusMsg}
          </p>
        )}

        <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={handleClearCreds}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/50 text-slate-400 hover:text-red-300 text-xs border border-slate-700"
          >
            Clear Token
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy !== null || !token.trim() || !gistId.trim()}
              onClick={handlePull}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold disabled:opacity-40"
            >
              {busy === 'pull' ? 'Pulling…' : '↓ Pull'}
            </button>
            <button
              type="button"
              disabled={busy !== null || !token.trim()}
              onClick={handlePush}
              className="px-3.5 py-1.5 rounded-lg bg-neon-blue hover:bg-blue-600 text-white text-xs font-semibold disabled:opacity-40"
            >
              {busy === 'push' ? 'Pushing…' : '↑ Push to Gist'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
