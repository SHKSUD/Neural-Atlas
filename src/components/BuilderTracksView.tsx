import React, { useMemo, useState } from 'react';
import type { BuilderTrack, StartupTeardown, TrackDifficulty, ViewMode } from '../types';
import { CheckIcon, CopyIcon, DownloadIcon } from './Icons';

interface BuilderTracksViewProps {
  tracks: BuilderTrack[];
  startupsById: Record<string, StartupTeardown>;
  search: string;
  viewMode: ViewMode;
  completedMilestones: Record<string, boolean>;
  onOpenTrack: (track: BuilderTrack) => void;
  onCopySpec: (track: BuilderTrack) => void;
  onDownloadSpec: (track: BuilderTrack, filename: 'GEMINI.md' | 'CLAUDE.md') => void;
  onFilterByTag?: (tag: string) => void;
}

const DIFFICULTIES: Array<'All' | TrackDifficulty> = ['All', 'Starter', 'Intermediate', 'Frontier'];

const DIFFICULTY_STYLE: Record<TrackDifficulty, string> = {
  Starter: 'bg-emerald-950/60 text-emerald-300 border-emerald-600/50',
  Intermediate: 'bg-sky-950/60 text-sky-300 border-sky-600/50',
  Frontier: 'bg-amber-950/60 text-amber-300 border-amber-600/50',
};

export const BuilderTracksView: React.FC<BuilderTracksViewProps> = ({
  tracks,
  startupsById,
  search,
  viewMode,
  completedMilestones,
  onOpenTrack,
  onCopySpec,
  onDownloadSpec,
  onFilterByTag,
}) => {
  const [difficulty, setDifficulty] = useState<'All' | TrackDifficulty>('All');
  const [hideCompleted, setHideCompleted] = useState(false);

  const getTrackProgress = (track: BuilderTrack) => {
    const done = track.milestones.filter(m => Boolean(completedMilestones[m.id])).length;
    const total = track.milestones.length;
    return { done, total, isComplete: total > 0 && done === total };
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tracks.filter(t => {
      if (difficulty !== 'All' && t.difficulty !== difficulty) return false;
      if (hideCompleted && getTrackProgress(t).isComplete) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.stackTags.some(tag => tag.toLowerCase().includes(q)) ||
        t.milestones.some(m => m.title.toLowerCase().includes(q))
      );
    });
  }, [tracks, difficulty, hideCompleted, search, completedMilestones]);

  const totalMilestones = useMemo(
    () => tracks.reduce((acc, t) => acc + t.milestones.length, 0),
    [tracks]
  );
  const completedCount = useMemo(
    () =>
      tracks.reduce(
        (acc, t) => acc + t.milestones.filter(m => Boolean(completedMilestones[m.id])).length,
        0
      ),
    [tracks, completedMilestones]
  );
  const completedTracksCount = useMemo(
    () => tracks.filter(t => getTrackProgress(t).isComplete).length,
    [tracks, completedMilestones]
  );

  return (
    <div className="space-y-4">
      {/* Compact Filter & Progress Header */}
      <div className="glass-panel rounded-2xl border border-slate-800 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {DIFFICULTIES.map(d => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                difficulty === d
                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/60'
                  : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setHideCompleted(v => !v)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
              hideCompleted
                ? 'bg-violet-950/70 text-violet-300 border-violet-500/60'
                : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            {hideCompleted ? 'Showing Active' : 'Hide Built'}
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <span>
            <strong className="text-emerald-300">{completedCount}</strong>/{totalMilestones} milestones
          </span>
          <span className="text-slate-700">•</span>
          <span>
            <strong className="text-white">{completedTracksCount}</strong>/{tracks.length} tracks built
          </span>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-slate-800 p-10 text-center">
          <p className="text-sm text-slate-300 font-medium">No builder tracks match your current filter.</p>
          <button
            type="button"
            onClick={() => {
              setDifficulty('All');
              setHideCompleted(false);
            }}
            className="mt-3 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700"
          >
            Reset Track Filters
          </button>
        </div>
      ) : viewMode === 'compact' ? (
        <div className="space-y-2">
          {filtered.map(track => {
            const { done, total, isComplete } = getTrackProgress(track);
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <div
                key={track.id}
                onClick={() => onOpenTrack(track)}
                className={`cyber-card rounded-xl border p-3.5 cursor-pointer flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                  isComplete
                    ? 'bg-emerald-950/15 border-emerald-700/40'
                    : 'bg-slate-900/60 border-slate-800 hover:border-emerald-500/50'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-white truncate">{track.title}</h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${DIFFICULTY_STYLE[track.difficulty]}`}>
                      {track.difficulty}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">{track.estimatedHours}</span>
                    {isComplete && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-600/50 text-[10px] font-semibold">
                        <CheckIcon className="w-3 h-3" /> Built
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">{track.subtitle}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-24">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                      <span>{done}/{total}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onCopySpec(track);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium inline-flex items-center gap-1"
                    title="Copy GEMINI.md / CLAUDE.md starter spec"
                  >
                    <CopyIcon className="w-3 h-3" /> Spec
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(track => {
            const { done, total, isComplete } = getTrackProgress(track);
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const linkedStartups = track.relatedStartupIds
              .map(id => startupsById[id])
              .filter(Boolean);

            return (
              <div
                key={track.id}
                onClick={() => onOpenTrack(track)}
                className={`cyber-card rounded-2xl border p-5 cursor-pointer flex flex-col justify-between gap-4 transition-all ${
                  isComplete
                    ? 'bg-emerald-950/15 border-emerald-700/50'
                    : 'bg-slate-900/65 border-slate-800 hover:border-emerald-500/50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${DIFFICULTY_STYLE[track.difficulty]}`}>
                        {track.difficulty}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800/90 text-slate-300 border border-slate-700">
                        {track.category}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      {track.estimatedHours}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white leading-snug mb-1.5 flex items-center gap-2">
                    <span>{track.title}</span>
                    {isComplete && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-600/50 text-[10px] font-semibold">
                        <CheckIcon className="w-3 h-3" /> Built
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-300/90 leading-relaxed mb-3">{track.subtitle}</p>

                  {/* Stack Tags (clickable cross-filter) */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {track.stackTags.map(tag => (
                      <button
                        key={tag}
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onFilterByTag?.(tag);
                        }}
                        className="px-2 py-0.5 rounded bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 text-[11px] font-mono text-slate-300 hover:text-sky-200 transition-colors"
                        title={`Filter tracks by ${tag}`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  {/* Related Startups Preview */}
                  {linkedStartups.length > 0 && (
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono uppercase text-[10px] text-slate-500">Inspired by:</span>
                      {linkedStartups.slice(0, 3).map(st => (
                        <span key={st.id} className="text-violet-300 font-medium">
                          {st.name}
                        </span>
                      ))}
                      {linkedStartups.length > 3 && (
                        <span className="text-slate-500">+{linkedStartups.length - 3}</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Progress Bar & Actions */}
                <div className="pt-3 border-t border-slate-800/80 space-y-3">
                  <div>
                    <div className="flex justify-between items-center text-[11px] font-mono mb-1">
                      <span className="text-slate-400">
                        Milestones: <strong className="text-slate-200">{done}/{total}</strong>
                      </span>
                      <span className={isComplete ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
                        {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isComplete ? 'bg-emerald-400' : 'bg-sky-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        onOpenTrack(track);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-600/50 text-xs font-semibold transition-colors"
                    >
                      Open Blueprint →
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onCopySpec(track);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium inline-flex items-center gap-1"
                        title="Copy GEMINI.md / CLAUDE.md starter spec"
                      >
                        <CopyIcon className="w-3 h-3" /> Copy Spec
                      </button>
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onDownloadSpec(track, 'GEMINI.md');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium inline-flex items-center gap-1"
                        title="Download GEMINI.md starter specification"
                      >
                        <DownloadIcon className="w-3 h-3" /> GEMINI.md
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
