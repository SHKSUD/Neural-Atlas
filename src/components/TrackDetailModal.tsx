import React, { useState } from 'react';
import type { BuilderTrack, StartupTeardown, TrackBuildLog, TrackDifficulty } from '../types';
import { CheckIcon, CopyIcon, DownloadIcon, LayersTrayIcon } from './Icons';

interface TrackDetailModalProps {
  track: BuilderTrack;
  modalRef: React.RefObject<HTMLDivElement | null>;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onClose: () => void;
  completedMilestones: Record<string, boolean>;
  onToggleMilestone: (milestoneId: string) => void;
  onSetTrackMilestones: (track: BuilderTrack, complete: boolean) => void;
  onCopySpec: (track: BuilderTrack) => void;
  onDownloadSpec: (track: BuilderTrack, filename: 'GEMINI.md' | 'CLAUDE.md') => void;
  startupsById: Record<string, StartupTeardown>;
  onOpenStartup: (startup: StartupTeardown) => void;
  entityByHandle: Record<string, any>;
  onOpenPerson: (person: any) => void;
  onAddHandlesToTray: (handles: string[], label: string) => void;
  tray: Set<string>;
  onFilterByTag?: (tag: string) => void;
  buildLog?: TrackBuildLog;
  onUpdateBuildLog?: (trackId: string, patch: TrackBuildLog) => void;
  onCopyLink?: (url: string, label: string) => void;
  onExportBuildLogMarkdown?: () => void;
}

const DIFFICULTY_STYLE: Record<TrackDifficulty, string> = {
  Starter: 'bg-emerald-950/60 text-emerald-300 border-emerald-600/50',
  Intermediate: 'bg-sky-950/60 text-sky-300 border-sky-600/50',
  Frontier: 'bg-amber-950/60 text-amber-300 border-amber-600/50',
};

export const TrackDetailModal: React.FC<TrackDetailModalProps> = ({
  track,
  modalRef,
  onKeyDown,
  onClose,
  completedMilestones,
  onToggleMilestone,
  onSetTrackMilestones,
  onCopySpec,
  onDownloadSpec,
  startupsById,
  onOpenStartup,
  entityByHandle,
  onOpenPerson,
  onAddHandlesToTray,
  tray,
  onFilterByTag,
  buildLog,
  onUpdateBuildLog,
  onCopyLink,
  onExportBuildLogMarkdown,
}) => {
  const [showSpecPreview, setShowSpecPreview] = useState(true);

  const doneCount = track.milestones.filter(m => Boolean(completedMilestones[m.id])).length;
  const totalCount = track.milestones.length;
  const isComplete = totalCount > 0 && doneCount === totalCount;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const linkedStartups = track.relatedStartupIds
    .map(id => startupsById[id])
    .filter(Boolean);

  const allPioneersInTray =
    track.relatedHandles.length > 0 && track.relatedHandles.every(h => tray.has(h));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${track.title} builder track`}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        onKeyDown={onKeyDown}
        className="glass-panel bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto overscroll-contain"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start gap-3 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${DIFFICULTY_STYLE[track.difficulty]}`}>
                {track.difficulty}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                {track.category}
              </span>
              <span className="text-[11px] font-mono text-slate-400">{track.estimatedHours}</span>
              {isComplete && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-300 border border-emerald-600/50 text-[10px] font-semibold">
                  <CheckIcon className="w-3 h-3" /> Track Built
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">{track.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">{track.subtitle}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onCopyLink && (
              <button
                type="button"
                onClick={() =>
                  onCopyLink(
                    `${window.location.origin}${window.location.pathname}?tab=tracks&track=${encodeURIComponent(track.id)}`,
                    track.title
                  )
                }
                aria-label="Copy deep link"
                title="Copy shareable link to this builder track"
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

        {/* Stack Tags (clickable cross-filter) */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {track.stackTags.map(tag => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                onClose();
                onFilterByTag?.(tag);
              }}
              className="px-2.5 py-0.5 rounded-md bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 text-[11px] font-mono text-sky-300 transition-colors"
              title={`Filter tracks by ${tag}`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Architecture Summary */}
        <div className="mb-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
            Architecture Pattern
          </span>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{track.architectureSummary}</p>
        </div>

        {/* Interactive Milestones */}
        <div className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
                Implementation Milestones ({doneCount}/{totalCount} · {pct}%)
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSetTrackMilestones(track, !isComplete)}
              className="text-[11px] font-medium text-slate-400 hover:text-white underline underline-offset-2"
            >
              {isComplete ? 'Reset Milestones' : 'Mark All Built'}
            </button>
          </div>

          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden mb-3">
            <div
              className={`h-full transition-all duration-300 ${isComplete ? 'bg-emerald-400' : 'bg-sky-400'}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="space-y-2">
            {track.milestones.map((m, idx) => {
              const checked = Boolean(completedMilestones[m.id]);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onToggleMilestone(m.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-3 ${
                    checked
                      ? 'bg-emerald-950/25 border-emerald-700/50'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'bg-slate-900 border-slate-600 text-transparent'
                    }`}
                  >
                    <CheckIcon className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`text-xs sm:text-sm font-semibold ${
                          checked ? 'text-emerald-200 line-through decoration-emerald-500/60' : 'text-white'
                        }`}
                      >
                        {idx + 1}. {m.title}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
                        {m.deliverable}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{m.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Starter Spec Export (GEMINI.md / CLAUDE.md) */}
        <div className="mb-5 p-3.5 rounded-xl bg-slate-950/85 border border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div>
              <span className="block text-[11px] font-mono uppercase tracking-wider text-violet-300 font-semibold">
                Agent Starter Spec (GEMINI.md / CLAUDE.md)
              </span>
              <span className="text-[11px] text-slate-400">
                Drop into a new repo root so your coding agent builds from this blueprint.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onCopySpec(track)}
                className="px-2.5 py-1.5 rounded-lg bg-violet-950/60 hover:bg-violet-900/70 text-violet-200 border border-violet-600/50 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <CopyIcon className="w-3.5 h-3.5" /> Copy Markdown
              </button>
              <button
                type="button"
                onClick={() => onDownloadSpec(track, 'GEMINI.md')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium inline-flex items-center gap-1"
              >
                <DownloadIcon className="w-3.5 h-3.5" /> GEMINI.md
              </button>
              <button
                type="button"
                onClick={() => onDownloadSpec(track, 'CLAUDE.md')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium inline-flex items-center gap-1"
              >
                <DownloadIcon className="w-3.5 h-3.5" /> CLAUDE.md
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSpecPreview(v => !v)}
            className="text-[11px] font-mono text-slate-400 hover:text-slate-200 mb-2"
          >
            {showSpecPreview ? '▾ Hide Spec Preview' : '▸ Show Spec Preview'}
          </button>

          {showSpecPreview && (
            <pre className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px] font-mono text-slate-300 whitespace-pre-wrap overflow-x-auto max-h-52 overflow-y-auto leading-relaxed">
              {track.starterSpecMarkdown}
            </pre>
          )}
        </div>

        {/* Personal Proof-of-Work Build Log */}
        {onUpdateBuildLog && (
          <div className="mb-5 p-3.5 rounded-xl bg-slate-950/80 border border-emerald-800/40 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
                Proof-of-Work Build Log (Auto-Saved)
              </span>
              {onExportBuildLogMarkdown && (
                <button
                  type="button"
                  onClick={onExportBuildLogMarkdown}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium inline-flex items-center gap-1"
                >
                  <CopyIcon className="w-3 h-3" /> Copy Portfolio MD
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="url"
                value={buildLog?.repoUrl || ''}
                onChange={e => onUpdateBuildLog(track.id, { ...buildLog, repoUrl: e.target.value, updatedAt: new Date().toISOString() })}
                placeholder="GitHub Repo URL (https://github.com/...)"
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500"
              />
              <input
                type="url"
                value={buildLog?.demoUrl || ''}
                onChange={e => onUpdateBuildLog(track.id, { ...buildLog, demoUrl: e.target.value, updatedAt: new Date().toISOString() })}
                placeholder="Live Demo URL (optional)"
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500"
              />
            </div>
            <textarea
              rows={2}
              value={buildLog?.notes || ''}
              onChange={e => onUpdateBuildLog(track.id, { ...buildLog, notes: e.target.value, updatedAt: new Date().toISOString() })}
              placeholder="Benchmarks, gotchas, or key learnings from building this..."
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500 resize-y"
            />
          </div>
        )}

        {/* Cross-Wing Bridges: Related Startups & Pioneers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800">
          {/* Related Startups */}
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              Real-World Startup Stacks
            </span>
            <div className="flex flex-wrap gap-1.5">
              {linkedStartups.map(st => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStartup(st);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-violet-950/50 hover:bg-violet-900/70 text-violet-200 border border-violet-600/40 text-xs font-medium transition-colors"
                >
                  ⚡ {st.name} →
                </button>
              ))}
            </div>
          </div>

          {/* Related Pioneers */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Pioneers to Follow
              </span>
              {track.relatedHandles.length > 0 && (
                <button
                  type="button"
                  onClick={() => onAddHandlesToTray(track.relatedHandles, track.title)}
                  disabled={allPioneersInTray}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold inline-flex items-center gap-1 border transition-colors ${
                    allPioneersInTray
                      ? 'bg-slate-800/50 text-slate-500 border-slate-800 cursor-not-allowed'
                      : 'bg-sky-950/60 hover:bg-sky-900/70 text-sky-300 border-sky-600/50'
                  }`}
                >
                  <LayersTrayIcon className="w-3 h-3" />
                  {allPioneersInTray ? 'In X Tray' : '+ All to X Tray'}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {track.relatedHandles.map(handle => {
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
                    >
                      {tracked.name} →
                    </button>
                  );
                }
                return (
                  <a
                    key={handle}
                    href={`https://x.com/${handle.replace('@', '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono"
                  >
                    {handle} ↗
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
