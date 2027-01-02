import React from 'react';
import {
  CheckIcon,
  ChevronIcon,
  CopyIcon,
  DownloadIcon,
  ExternalFollowIcon,
  LayersTrayIcon,
  TrashIcon,
} from './Icons';

interface CustomTrayProps {
  tray: Set<string>;
  isTrayOpen: boolean;
  setIsTrayOpen: (open: boolean) => void;
  savedLists: Record<string, string[]>;
  listNameInput: string;
  setListNameInput: (val: string) => void;
  entityByHandle: Record<string, any>;
  onOpenDetail: (entity: any) => void;
  onToggleTray: (handle: string) => void;
  onSaveNamedList: (e: React.FormEvent) => void;
  onLoadNamedList: (name: string) => void;
  onDeleteNamedList: (name: string) => void;
  onOpenFollowIntents: () => void;
  onMarkTrayFollowed: () => void;
  onDownloadCSV: () => void;
  onClearTray: () => void;
  onShowToast: (msg: string) => void;
}

export const CustomTray: React.FC<CustomTrayProps> = ({
  tray,
  isTrayOpen,
  setIsTrayOpen,
  savedLists,
  listNameInput,
  setListNameInput,
  entityByHandle,
  onOpenDetail,
  onToggleTray,
  onSaveNamedList,
  onLoadNamedList,
  onDeleteNamedList,
  onOpenFollowIntents,
  onMarkTrayFollowed,
  onDownloadCSV,
  onClearTray,
  onShowToast,
}) => {
  const isEmpty = tray.size === 0;

  if (isEmpty && !isTrayOpen) {
    return (
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40">
        <button
          type="button"
          onClick={() => setIsTrayOpen(true)}
          aria-label="Open Custom X List Tray and Saved Lists"
          className="glass-panel px-3.5 py-2.5 sm:py-2 rounded-full border border-slate-700 hover:border-neon-blue/60 shadow-xl text-xs font-medium text-slate-200 hover:text-white flex items-center gap-2 transition-all"
        >
          <LayersTrayIcon className="w-3.5 h-3.5 text-neon-blue shrink-0" />
          <span>X Tray</span>
          <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono text-[11px]">0</span>
          <span className="text-slate-600">·</span>
          <span className="text-neon-blue inline-flex items-center gap-1">
            Saved Lists ({Object.keys(savedLists).length})
            <ChevronIcon className="w-3 h-3" open={false} />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-2.5 sm:p-4 pb-[max(0.625rem,env(safe-area-inset-bottom))] pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))]">
      <div className="max-w-5xl mx-auto glass-panel rounded-2xl border border-slate-700 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-800/90 gap-2">
          <button
            type="button"
            onClick={() => setIsTrayOpen(!isTrayOpen)}
            className="flex items-center gap-2 sm:gap-3 text-left min-w-0 flex-1 cursor-pointer group"
          >
            <LayersTrayIcon className="w-4 h-4 text-neon-blue shrink-0" />
            <span className="font-semibold text-xs sm:text-sm text-white group-hover:text-neon-blue transition-colors flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
              <span className="sm:hidden">X Tray</span>
              <span className="hidden sm:inline">Custom X List Tray</span>
              <span className="px-2 py-0.5 rounded-full bg-neon-blue/20 text-neon-blue text-[11px] sm:text-xs font-mono">
                {tray.size}
                <span className="hidden sm:inline"> selected</span>
              </span>
            </span>
            <span className="text-xs text-slate-400 hidden md:inline-flex items-center gap-1">
              <ChevronIcon className="w-3.5 h-3.5" open={isTrayOpen} />
              {isTrayOpen ? 'Collapse tray' : 'Manage handles & saved lists'}
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!isEmpty ? (
              <>
                <button
                  type="button"
                  onClick={onOpenFollowIntents}
                  className="text-[11px] sm:text-xs px-2.5 sm:px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ExternalFollowIcon className="w-3.5 h-3.5" />
                  Follow All
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText([...tray].join(' '));
                    onShowToast('Copied handles to clipboard');
                  }}
                  className="text-[11px] sm:text-xs px-2.5 sm:px-3 py-1.5 rounded-lg bg-neon-blue hover:bg-blue-600 text-white font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <CopyIcon className="w-3.5 h-3.5" />
                  Copy
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsTrayOpen(false)}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200"
              >
                Close
              </button>
            )}
          </div>
        </div>

        {isTrayOpen && (
          <div className="p-4 border-t border-slate-700/50 bg-slate-900/95 space-y-3">
            {/* Saved Named X Lists Manager */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono uppercase text-slate-400 mr-1">Saved Lists:</span>
                {Object.entries(savedLists).map(([name, list]) => (
                  <span
                    key={name}
                    className="inline-flex items-center rounded-md bg-slate-800 border border-slate-700 text-xs overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => onLoadNamedList(name)}
                      className="px-2.5 py-1 text-slate-200 hover:text-neon-blue font-medium transition-colors"
                    >
                      {name} ({list.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNamedList(name)}
                      aria-label={`Delete saved list ${name}`}
                      title="Delete saved list"
                      className="px-2 py-1 text-slate-400 hover:text-red-400 border-l border-slate-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <form onSubmit={onSaveNamedList} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={listNameInput}
                  onChange={e => setListNameInput(e.target.value)}
                  disabled={isEmpty}
                  placeholder={isEmpty ? 'Add handles to save...' : 'Save tray as list...'}
                  className="px-2.5 py-1 bg-slate-950 border border-slate-700 rounded-md text-xs text-white outline-none focus:border-neon-blue w-40 disabled:opacity-40 disabled:cursor-not-allowed"
                />
                <button
                  type="submit"
                  disabled={isEmpty || !listNameInput.trim()}
                  className="px-2.5 py-1 rounded-md bg-neon-blue/20 hover:bg-neon-blue/30 text-neon-blue border border-neon-blue/40 text-xs font-semibold disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
                >
                  Save List
                </button>
              </form>
            </div>

            {/* Interactive Handle Chips */}
            <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-slate-950/90 border border-slate-800">
              {isEmpty ? (
                <span className="text-xs text-slate-400 leading-relaxed">
                  Your tray is empty — load a <strong className="text-slate-200">Saved List</strong> above, pick a{' '}
                  <strong className="text-slate-200">Starter Pack</strong>, or click{' '}
                  <strong className="text-slate-200">+ Tray</strong> on any profile or startup founder.
                </span>
              ) : (
                [...tray].map(h => {
                  const ent = entityByHandle[h];
                  return (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-700 text-xs text-slate-200"
                    >
                      <button
                        type="button"
                        onClick={() => ent && onOpenDetail(ent)}
                        className="hover:text-neon-blue font-mono"
                        title={ent ? `${ent.name} (${ent.affiliation || ent.focus})` : h}
                      >
                        {ent ? ent.name : h} <span className="text-slate-400">{h}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleTray(h)}
                        aria-label={`Remove ${h} from tray`}
                        className="text-slate-400 hover:text-red-400 ml-0.5 px-1"
                      >
                        ×
                      </button>
                    </span>
                  );
                })
              )}
            </div>

            {/* Footer Bulk Actions (Disabled cleanly when tray is empty) */}
            <div className="flex flex-wrap gap-2 justify-between items-center pt-1">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isEmpty}
                  onClick={() => {
                    const query = `(${[...tray].map(h => `from:${h.replace(/^@/, '')}`).join(' OR ')})`;
                    navigator.clipboard.writeText(query);
                    onShowToast('Copied X search query');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/70 text-indigo-200 text-xs border border-indigo-600/50 font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
                  title="Copy (from:handle1 OR from:handle2) query for X search"
                >
                  <CopyIcon className="w-3.5 h-3.5" />
                  Copy X Query
                </button>
                <a
                  href={
                    isEmpty
                      ? undefined
                      : `https://x.com/search?q=${encodeURIComponent(`(${[...tray].map(h => `from:${h.replace(/^@/, '')}`).join(' OR ')})`)}&f=live`
                  }
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={isEmpty}
                  onClick={e => { if (isEmpty) e.preventDefault(); }}
                  className={`px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs border border-slate-700 inline-flex items-center gap-1.5 ${isEmpty ? 'opacity-40 pointer-events-none cursor-not-allowed' : ''}`}
                  title="Open live X search for all handles in tray"
                >
                  Search X ↗
                </a>
                <a
                  href={
                    isEmpty
                      ? undefined
                      : `https://x.com/search?q=${encodeURIComponent(`(${[...tray].map(h => `from:${h.replace(/^@/, '')}`).join(' OR ')}) since:${new Date(Date.now() - 86400 * 1000).toISOString().slice(0, 10)} -filter:replies`)}&f=live`
                  }
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={isEmpty}
                  onClick={e => { if (isEmpty) e.preventDefault(); }}
                  className={`px-3 py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/70 text-amber-200 text-xs border border-amber-600/50 font-semibold inline-flex items-center gap-1.5 ${isEmpty ? 'opacity-40 pointer-events-none cursor-not-allowed' : ''}`}
                  title="Open algorithm-free last-24h chronological X feed (no replies) for tray handles"
                >
                  ⚡ 24h Pulse ↗
                </a>
                <button
                  type="button"
                  disabled={isEmpty}
                  onClick={() => {
                    const handlesParam = [...tray].map(h => h.replace(/^@/, '')).join(',');
                    const shareUrl = `${window.location.origin}${window.location.pathname}?handles=${encodeURIComponent(handlesParam)}`;
                    navigator.clipboard.writeText(shareUrl);
                    onShowToast(`Copied share URL (${tray.size} handles)`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-violet-950/60 hover:bg-violet-900/70 text-violet-200 text-xs border border-violet-600/50 font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
                  title="Copy shareable link with ?handles= URL parameter"
                >
                  <CopyIcon className="w-3.5 h-3.5" />
                  Share URL
                </button>
                <button
                  type="button"
                  disabled={isEmpty}
                  onClick={() => {
                    navigator.clipboard.writeText([...tray].map(h => h.replace('@', '')).join(', '));
                    onShowToast('Copied CSV handles');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 inline-flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
                >
                  <CopyIcon className="w-3.5 h-3.5" />
                  Copy CSV
                </button>
                <button
                  type="button"
                  disabled={isEmpty}
                  onClick={onDownloadCSV}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 inline-flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
                >
                  <DownloadIcon className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  disabled={isEmpty}
                  onClick={onMarkTrayFollowed}
                  className="px-3 py-1.5 rounded-lg bg-sky-900/40 hover:bg-sky-900/60 text-sky-300 text-xs border border-sky-700/50 inline-flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
                >
                  <CheckIcon className="w-3.5 h-3.5" />
                  Mark Tray Followed
                </button>
              </div>
              <button
                type="button"
                disabled={isEmpty}
                onClick={onClearTray}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/50 text-slate-400 hover:text-red-400 text-xs border border-slate-700 transition-colors inline-flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
              >
                <TrashIcon className="w-3.5 h-3.5" />
                Clear Tray
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
