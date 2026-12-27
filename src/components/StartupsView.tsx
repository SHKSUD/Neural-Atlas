import React, { useMemo, useState } from 'react';
import type { StartupCategory, StartupTeardown, ViewMode } from '../types';
import { CheckIcon, CodeRepoIcon } from './Icons';

interface StartupsViewProps {
  startups: StartupTeardown[];
  search: string;
  viewMode: ViewMode;
  studiedStartups: Set<string>;
  tray: Set<string>;
  onToggleStudied: (id: string) => void;
  onAddFoundersToTray: (startup: StartupTeardown) => void;
  onSelectStartup: (startup: StartupTeardown) => void;
  onClearSearch: () => void;
  compareIds?: string[];
  onToggleCompare?: (id: string) => void;
  onOpenCompare?: () => void;
  onClearCompare?: () => void;
  onOpenAddStartup?: () => void;
}

const COHORT_FILTERS = ['All', 'YC', 'Peak XV', 'Frontier Seed'] as const;
const CATEGORY_FILTERS: ('All' | StartupCategory)[] = [
  'All',
  'Coding & SWE Agents',
  'Browser & Computer Use',
  'Voice & Multimodal',
  'Agent Infra & Memory',
  'Inference & Systems',
];

const getCohortStyle = (cohort: string) => {
  if (cohort.startsWith('YC')) return 'bg-orange-950/60 text-orange-300 border-orange-600/50';
  if (cohort === 'Peak XV') return 'bg-rose-950/60 text-rose-300 border-rose-600/50';
  return 'bg-violet-950/60 text-violet-300 border-violet-600/50';
};

export const StartupsView: React.FC<StartupsViewProps> = ({
  startups,
  search,
  viewMode,
  studiedStartups,
  tray,
  onToggleStudied,
  onAddFoundersToTray,
  onSelectStartup,
  onClearSearch,
  compareIds = [],
  onToggleCompare,
  onOpenCompare,
  onClearCompare,
  onOpenAddStartup,
}) => {
  const [cohortFilter, setCohortFilter] = useState<(typeof COHORT_FILTERS)[number]>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | StartupCategory>('All');
  const [hideStudied, setHideStudied] = useState(false);

  const matchesCohort = (s: StartupTeardown, cf: (typeof COHORT_FILTERS)[number]) => {
    if (cf === 'All') return true;
    if (cf === 'YC') return s.cohort.startsWith('YC');
    return s.cohort === cf;
  };

  const cohortCounts = useMemo(() => {
    const base = hideStudied ? startups.filter(s => !studiedStartups.has(s.id)) : startups;
    const map: Record<string, number> = { All: base.length, YC: 0, 'Peak XV': 0, 'Frontier Seed': 0 };
    for (const s of base) {
      if (s.cohort.startsWith('YC')) map.YC += 1;
      else if (s.cohort === 'Peak XV') map['Peak XV'] += 1;
      else map['Frontier Seed'] += 1;
    }
    return map;
  }, [startups, hideStudied, studiedStartups]);

  const filtered = useMemo(() => {
    let list = startups;
    if (cohortFilter !== 'All') {
      list = list.filter(s => matchesCohort(s, cohortFilter));
    }
    if (categoryFilter !== 'All') {
      list = list.filter(s => s.category === categoryFilter);
    }
    if (hideStudied) {
      list = list.filter(s => !studiedStartups.has(s.id));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        [
          s.name,
          s.oneLiner,
          s.cohort,
          s.category,
          s.problem,
          s.builderTakeaway,
          ...s.stack.coreModels,
          ...s.stack.orchestration,
          ...s.stack.infra,
          ...s.founderHandles,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q)
      );
    }
    return list;
  }, [startups, cohortFilter, categoryFilter, hideStudied, studiedStartups, search]);

  return (
    <div>
      {/* Compare Selection Bar */}
      {compareIds.length > 0 && (
        <div className="mb-3 p-3 rounded-xl bg-violet-950/35 border border-violet-600/50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-mono uppercase text-[10px] text-violet-300 font-bold">Compare ({compareIds.length}/3):</span>
            {compareIds.map(id => {
              const st = startups.find(x => x.id === id);
              if (!st) return null;
              return (
                <span key={id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 border border-violet-700/60 text-violet-200 text-xs">
                  {st.name}
                  <button
                    type="button"
                    onClick={() => onToggleCompare?.(id)}
                    aria-label={`Remove ${st.name} from compare`}
                    className="text-slate-400 hover:text-white ml-0.5"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={compareIds.length < 2}
              onClick={onOpenCompare}
              className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Compare Stacks ({compareIds.length}) →
            </button>
            <button
              type="button"
              onClick={onClearCompare}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Cohort + Category Filter Strip */}
      <div className="flex flex-col gap-2 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-fade-right pr-6">
            {COHORT_FILTERS.map(cf => {
              const active = cohortFilter === cf;
              return (
                <button
                  key={cf}
                  type="button"
                  onClick={() => setCohortFilter(cf)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    active
                      ? 'bg-violet-500/20 text-white border-violet-500 shadow-sm'
                      : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {cf === 'YC' ? 'Y Combinator' : cf}
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${active ? 'bg-violet-500/30 text-violet-200' : 'bg-slate-950/70 text-slate-400'}`}>
                    {cohortCounts[cf] || 0}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenAddStartup && (
              <button
                type="button"
                onClick={onOpenAddStartup}
                className="px-3 py-1.5 rounded-lg bg-violet-600/25 hover:bg-violet-600/40 text-violet-200 border border-violet-500/60 text-xs font-semibold whitespace-nowrap transition-colors"
              >
                + Add Startup
              </button>
            )}
            <button
              type="button"
              onClick={() => setHideStudied(!hideStudied)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                hideStudied
                  ? 'bg-emerald-900/40 text-emerald-300 border-emerald-700'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {hideStudied ? '✓ Hiding Studied' : `Hide Studied (${studiedStartups.size})`}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-fade-right pr-8 pb-1">
          {CATEGORY_FILTERS.map(cat => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-800 text-white border-violet-500/70'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800/80 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-2xl border border-slate-800">
          <p className="text-slate-400 text-sm mb-3">No startup stack teardowns match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setCohortFilter('All');
              setCategoryFilter('All');
              setHideStudied(false);
              onClearSearch();
            }}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white border border-slate-700"
          >
            Reset Stack Filters
          </button>
        </div>
      ) : viewMode === 'compact' ? (
        <div className="glass-panel rounded-2xl border border-slate-800 divide-y divide-slate-800/70 overflow-hidden w-full max-w-full">
          {filtered.map(s => {
            const isStudied = studiedStartups.has(s.id);
            const allFoundersInTray = s.founderHandles.length > 0 && s.founderHandles.every(h => tray.has(h));
            return (
              <div
                key={s.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectStartup(s)}
                onKeyDown={e => {
                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onSelectStartup(s);
                  }
                }}
                className={`px-4 py-3 hover:bg-slate-800/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer w-full min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  isStudied ? 'bg-emerald-950/10' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-sm text-white truncate">{s.name}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${getCohortStyle(s.cohort)}`}>
                      {s.cohort}
                    </span>
                    <span className="text-xs text-slate-400 truncate hidden lg:inline min-w-0">· {s.stack.orchestration[0]}</span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{s.oneLiner}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800/80 text-slate-300 border border-slate-700 whitespace-nowrap">
                    {s.category}
                  </span>
                  <button
                    type="button"
                    aria-pressed={isStudied}
                    onClick={e => {
                      e.stopPropagation();
                      onToggleStudied(s.id);
                    }}
                    className={`px-2.5 py-1 rounded text-xs border whitespace-nowrap inline-flex items-center gap-1 ${
                      isStudied
                        ? 'bg-emerald-900/40 text-emerald-300 border-emerald-700'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {isStudied && <CheckIcon className="w-3 h-3" />}
                    {isStudied ? 'Studied' : 'Mark Studied'}
                  </button>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onAddFoundersToTray(s);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-semibold border whitespace-nowrap ${
                      allFoundersInTray
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-neon-blue'
                    }`}
                  >
                    {allFoundersInTray ? '✓ Founders in Tray' : '+ Founders'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(s => {
            const isStudied = studiedStartups.has(s.id);
            const allFoundersInTray = s.founderHandles.length > 0 && s.founderHandles.every(h => tray.has(h));
            return (
              <div
                key={s.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectStartup(s)}
                onKeyDown={e => {
                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onSelectStartup(s);
                  }
                }}
                aria-label={`Inspect ${s.name} stack teardown`}
                className={`cyber-card glass-panel rounded-xl p-5 flex flex-col h-full group border-t-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  isStudied
                    ? 'border-t-emerald-500/80 ring-1 ring-emerald-500/30 bg-slate-900/90'
                    : 'border-t-violet-500/50 hover:border-t-violet-400'
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-base text-white group-hover:text-violet-300 transition-colors">
                        {s.name}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getCohortStyle(s.cohort)}`}>
                        {s.cohort}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">{s.category}</p>
                  </div>
                  <a
                    href={s.repoUrl || s.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={e => e.stopPropagation()}
                    aria-label={`Open ${s.name} source`}
                    title={s.repoUrl ? 'Open GitHub repository' : 'Open launch source'}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-mono shrink-0"
                  >
                    <CodeRepoIcon className="w-3 h-3" />
                    ↗
                  </a>
                </div>

                <p className="text-xs text-slate-300/90 leading-relaxed mb-3.5">{s.oneLiner}</p>

                {/* 3-Layer Stack Breakdown Preview */}
                <div className="space-y-1.5 mb-3.5 p-2.5 rounded-lg bg-slate-950/75 border border-slate-800/90 text-[11px]">
                  <div className="flex gap-1.5">
                    <span className="font-mono text-sky-400 shrink-0">Models:</span>
                    <span className="text-slate-300 truncate">{s.stack.coreModels.join(' · ')}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="font-mono text-violet-400 shrink-0">Orch:</span>
                    <span className="text-slate-300 truncate">{s.stack.orchestration.join(' · ')}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="font-mono text-emerald-400 shrink-0">Infra:</span>
                    <span className="text-slate-300 truncate">{s.stack.infra.join(' · ')}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-700/30 mb-4 flex-grow">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-amber-300 mb-0.5">
                    Builder Takeaway
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{s.builderTakeaway}</p>
                </div>

                <div className="flex justify-between items-center mt-auto pt-3 border-t border-slate-800/60 gap-2">
                  <button
                    type="button"
                    aria-pressed={isStudied}
                    onClick={e => {
                      e.stopPropagation();
                      onToggleStudied(s.id);
                    }}
                    className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-medium border transition-all inline-flex items-center gap-1 ${
                      isStudied
                        ? 'bg-emerald-900/40 text-emerald-300 border-emerald-700/60'
                        : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {isStudied && <CheckIcon className="w-3 h-3" />}
                    {isStudied ? 'Studied' : 'Mark Studied'}
                  </button>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onToggleCompare?.(s.id);
                    }}
                    className={`px-2 py-1.5 min-h-[34px] rounded-lg text-[11px] font-semibold border transition-all ${
                      compareIds.includes(s.id)
                        ? 'bg-violet-600/30 text-violet-200 border-violet-500'
                        : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-violet-200 hover:border-violet-600/50'
                    }`}
                    title="Select 2–3 startups to compare side-by-side"
                  >
                    {compareIds.includes(s.id) ? '✓ Compare' : '⇄ Compare'}
                  </button>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onAddFoundersToTray(s);
                    }}
                    className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold border transition-all ${
                      allFoundersInTray
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                        : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-neon-blue hover:border-neon-blue hover:text-white'
                    }`}
                  >
                    {allFoundersInTray ? '✓ Founders' : '+ Founders'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
