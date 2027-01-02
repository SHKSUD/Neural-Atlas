import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { BuilderTrack, StartupTeardown, TabType } from '../types';

interface PaletteItem {
  id: string;
  group: 'Actions' | 'Startups' | 'Builder Tracks' | 'People';
  label: string;
  subtitle?: string;
  badge?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  people: any[];
  startups: StartupTeardown[];
  tracks: BuilderTrack[];
  onSwitchTab: (tab: TabType) => void;
  onOpenPerson: (person: any) => void;
  onOpenStartup: (startup: StartupTeardown) => void;
  onOpenTrack: (track: BuilderTrack) => void;
  onToggleViewMode: () => void;
  onOpenTray: () => void;
  onExportBackup: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  people,
  startups,
  tracks,
  onSwitchTab,
  onOpenPerson,
  onOpenStartup,
  onOpenTrack,
  onToggleViewMode,
  onOpenTray,
  onExportBackup,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 10);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      { id: 'act-people', group: 'Actions', label: 'Go to People Directory', badge: '1', onSelect: () => onSwitchTab('people') },
      { id: 'act-feed', group: 'Actions', label: 'Go to Live Portal Feed', badge: '2', onSelect: () => onSwitchTab('feed') },
      { id: 'act-startups', group: 'Actions', label: 'Go to Startups & Stacks', badge: '3', onSelect: () => onSwitchTab('startups') },
      { id: 'act-tracks', group: 'Actions', label: 'Go to Builder Tracks', badge: '4', onSelect: () => onSwitchTab('tracks') },
      { id: 'act-tray', group: 'Actions', label: 'Open Custom X List Tray', badge: 'Tray', onSelect: onOpenTray },
      { id: 'act-view', group: 'Actions', label: 'Toggle Grid / Compact View', badge: 'View', onSelect: onToggleViewMode },
      { id: 'act-export', group: 'Actions', label: 'Export Workspace JSON Backup', badge: 'JSON', onSelect: onExportBackup },
    ];

    const startupItems: PaletteItem[] = startups.map(s => ({
      id: `st-${s.id}`,
      group: 'Startups',
      label: s.name,
      subtitle: s.oneLiner,
      badge: s.cohort,
      onSelect: () => onOpenStartup(s),
    }));

    const trackItems: PaletteItem[] = tracks.map(t => ({
      id: `tr-${t.id}`,
      group: 'Builder Tracks',
      label: t.title,
      subtitle: t.stackTags.join(' · '),
      badge: t.difficulty,
      onSelect: () => onOpenTrack(t),
    }));

    const peopleItems: PaletteItem[] = people.map(p => ({
      id: `p-${p.xHandle}`,
      group: 'People',
      label: p.name,
      subtitle: `${p.xHandle} · ${p.affiliation || p.focus || ''}`,
      badge: p._kind === 'companies' ? 'Lab' : p._kind === 'creators' ? 'Creator' : 'Engineer',
      onSelect: () => onOpenPerson(p),
    }));

    return [...actions, ...trackItems, ...startupItems, ...peopleItems];
  }, [people, startups, tracks, onSwitchTab, onOpenPerson, onOpenStartup, onOpenTrack, onToggleViewMode, onOpenTray, onExportBackup]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.filter(i => i.group === 'Actions' || i.group === 'Builder Tracks').slice(0, 14);
    }
    return allItems
      .filter(i => `${i.label} ${i.subtitle || ''} ${i.badge || ''} ${i.group}`.toLowerCase().includes(q))
      .slice(0, 18);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].onSelect();
      onClose();
    }
  };

  const badgeClass = (group: PaletteItem['group']) => {
    if (group === 'Startups') return 'bg-violet-950/70 text-violet-300 border-violet-700/50';
    if (group === 'Builder Tracks') return 'bg-emerald-950/70 text-emerald-300 border-emerald-700/50';
    if (group === 'People') return 'bg-sky-950/70 text-sky-300 border-sky-700/50';
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cross-wing command palette"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[max(2rem,10dvh)] p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass-panel bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-800">
          <span className="text-slate-400 text-sm">⌘</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Jump to people, startups, tracks, or actions..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
          />
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-400 shrink-0">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55dvh] overflow-y-auto overscroll-contain p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">No matching results for “{query}”.</p>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  item.onSelect();
                  onClose();
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                  idx === activeIndex ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-medium truncate">{item.label}</span>
                    <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">{item.group}</span>
                  </div>
                  {item.subtitle && (
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.subtitle}</p>
                  )}
                </div>
                {item.badge && (
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-mono shrink-0 ${badgeClass(item.group)}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
