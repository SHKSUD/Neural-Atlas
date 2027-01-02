import React from 'react';
import type { BuilderTrack, StartupTeardown } from '../types';
import { CheckIcon, CodeRepoIcon, CopyIcon } from './Icons';

interface StartupModalProps {
  startup: StartupTeardown;
  modalRef: React.RefObject<HTMLDivElement | null>;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onClose: () => void;
  isStudied: boolean;
  onToggleStudied: (id: string) => void;
  entityByHandle: Record<string, any>;
  onOpenPerson: (person: any) => void;
  onAddFoundersToTray: (startup: StartupTeardown) => void;
  tray: Set<string>;
  relatedTracks?: BuilderTrack[];
  onOpenTrack?: (track: BuilderTrack) => void;
  onCopyLink?: (url: string, label: string) => void;
  onDeleteCustom?: (id: string) => void;
}

export const StartupModal: React.FC<StartupModalProps> = ({
  startup,
  modalRef,
  onKeyDown,
  onClose,
  isStudied,
  onToggleStudied,
  entityByHandle,
  onOpenPerson,
  onAddFoundersToTray,
  tray,
  relatedTracks = [],
  onOpenTrack,
  onCopyLink,
  onDeleteCustom,
}) => {
  const allFoundersInTray =
    startup.founderHandles.length > 0 && startup.founderHandles.every(h => tray.has(h));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${startup.name} stack teardown`}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        onKeyDown={onKeyDown}
        className="glass-panel bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto overscroll-contain"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-start gap-3 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-white">{startup.name}</h2>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border bg-violet-950/60 text-violet-300 border-violet-600/50">
                {startup.cohort}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium border bg-slate-800 text-slate-300 border-slate-700">
                {startup.category}
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-1.5">{startup.oneLiner}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onCopyLink && (
              <button
                type="button"
                onClick={() =>
                  onCopyLink(
                    `${window.location.origin}${window.location.pathname}?tab=startups&startup=${encodeURIComponent(startup.id)}`,
                    startup.name
                  )
                }
                aria-label="Copy deep link"
                title="Copy shareable link to this teardown"
                className="px-2.5 h-9 inline-flex items-center gap-1 rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors"
              >
                <CopyIcon className="w-3.5 h-3.5" /> Link
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-white text-base transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Bottleneck Problem */}
        <div className="mb-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
            Core Bottleneck Solved
          </span>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{startup.problem}</p>
        </div>

        {/* 3-Layer Stack Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="block text-[10px] font-mono uppercase text-sky-400 mb-1.5">Core Models</span>
            <ul className="space-y-1 text-xs text-slate-200">
              {startup.stack.coreModels.map(m => (
                <li key={m} className="leading-snug">• {m}</li>
              ))}
            </ul>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="block text-[10px] font-mono uppercase text-violet-400 mb-1.5">Orchestration</span>
            <ul className="space-y-1 text-xs text-slate-200">
              {startup.stack.orchestration.map(o => (
                <li key={o} className="leading-snug">• {o}</li>
              ))}
            </ul>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="block text-[10px] font-mono uppercase text-emerald-400 mb-1.5">Infrastructure</span>
            <ul className="space-y-1 text-xs text-slate-200">
              {startup.stack.infra.map(i => (
                <li key={i} className="leading-snug">• {i}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Stealable Builder Takeaway */}
        <div className="mb-5 p-3.5 rounded-xl bg-amber-950/25 border border-amber-700/40">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-amber-300 mb-1">
            Stealable Builder Takeaway
          </span>
          <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">{startup.builderTakeaway}</p>
        </div>

        {/* Founders (Cross-linked to People directory if tracked) */}
        <div className="mb-5">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Founders & Builders
          </span>
          <div className="flex flex-wrap gap-2">
            {startup.founderHandles.map(handle => {
              const tracked = entityByHandle[handle];
              if (tracked) {
                return (
                  <button
                    key={handle}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPerson(tracked);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-neon-blue/15 hover:bg-neon-blue/25 text-neon-blue border border-neon-blue/40 text-xs font-mono transition-colors"
                    title="Open profile & Artifact Canon in People directory"
                  >
                    {tracked.name} ({handle}) →
                  </button>
                );
              }
              return (
                <a
                  key={handle}
                  href={`https://x.com/${handle.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono transition-colors"
                >
                  {handle} ↗
                </a>
              );
            })}
          </div>
        </div>

        {/* Cross-Wing Bridge: Related Builder Tracks */}
        {relatedTracks.length > 0 && onOpenTrack && (
          <div className="mb-5">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-emerald-400 mb-2">
              Build With This Stack
            </span>
            <div className="flex flex-wrap gap-2">
              {relatedTracks.map(track => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTrack(track);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-950/50 hover:bg-emerald-900/70 text-emerald-200 border border-emerald-600/50 text-xs font-semibold transition-colors"
                >
                  🛠 {track.title} ({track.difficulty}) →
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap justify-between items-center gap-2 pt-3.5 border-t border-slate-800">
          <div className="flex flex-wrap gap-2">
            <a
              href={startup.repoUrl || startup.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <CodeRepoIcon className="w-3.5 h-3.5" />
              {startup.repoUrl ? 'Inspect GitHub Repo ↗' : 'View Source ↗'}
            </a>
            <button
              type="button"
              aria-pressed={isStudied}
              onClick={() => onToggleStudied(startup.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 ${
                isStudied
                  ? 'bg-emerald-900/40 text-emerald-300 border-emerald-700'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
            >
              <CheckIcon className="w-3.5 h-3.5" />
              {isStudied ? 'Marked Studied' : 'Mark Studied'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            {(startup as any).isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => {
                  onDeleteCustom(startup.id);
                  onClose();
                }}
                className="px-3 py-2 rounded-lg bg-red-900/40 hover:bg-red-900/60 text-red-300 border border-red-800 text-xs font-semibold"
              >
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={() => onAddFoundersToTray(startup)}
              className="px-3.5 py-2 rounded-lg bg-neon-blue hover:bg-blue-600 text-white text-xs font-semibold"
            >
              {allFoundersInTray ? '✓ Founders in Tray' : '+ Add Founders to Tray'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
