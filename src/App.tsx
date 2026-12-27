import React, { Suspense, lazy, useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { engineers as baseEngineers, companies as baseCompanies, creators as baseCreators } from './data';
import { CANON_BY_HANDLE } from './data/canon';
import { startups as baseStartups } from './data/startups';
import { builderTracks as baseTracks } from './data/tracks';
import { StartupsView } from './components/StartupsView';
import { BuilderTracksView } from './components/BuilderTracksView';
import { CommandPalette } from './components/CommandPalette';
import { CustomTray } from './components/CustomTray';
import { CodeRepoIcon, CopyIcon, DownloadIcon, PaperIcon, TalkIcon, UploadIcon } from './components/Icons';
import type { BuilderTrack, FeedItem, PeopleKind, PortalSource, StartupTeardown, TabType, TrackBuildLog, ViewMode } from './types';

const StartupModal = lazy(() => import('./components/StartupModal').then(m => ({ default: m.StartupModal })));
const TrackDetailModal = lazy(() => import('./components/TrackDetailModal').then(m => ({ default: m.TrackDetailModal })));
const StartupCompareModal = lazy(() => import('./components/StartupCompareModal').then(m => ({ default: m.StartupCompareModal })));
const AddStartupModal = lazy(() => import('./components/AddStartupModal').then(m => ({ default: m.AddStartupModal })));
const GistSyncModal = lazy(() => import('./components/GistSyncModal').then(m => ({ default: m.GistSyncModal })));

const engineerFilters = ['All', 'Architecture', 'Scaling', 'Infrastructure', 'Reasoning', 'Safety', 'Open Source', 'Robotics', 'Education', 'Foundations', 'Leadership', 'Vision', 'Embodied AI', 'Evaluation', 'Policy', 'Mechanistic Interpretability'];
const companyFilters = ['All', 'Frontier', 'Open Source', 'Infrastructure', 'Edge'];
const creatorFilters = ['All', 'Hardware & HCI', 'Product UI/UX', 'Generative Art', 'Creative Tools'];
const portalSources: PortalSource[] = ['All', 'GitHub Releases', 'Pioneer Blogs', 'TechCrunch', 'Hacker News', 'The Verge', 'MIT Tech Review', 'Hugging Face', 'arXiv'];

const DEFAULT_WATCHED_REPOS = [
  'vllm-project/vllm',
  'ggml-org/llama.cpp',
  'ollama/ollama',
  'vercel/ai',
  'modelcontextprotocol/servers',
  'browser-use/browser-use',
  'langfuse/langfuse',
  'mastra-ai/mastra',
  'cline/cline',
];

const build24hPulseUrl = (handles: string[]) => {
  const since = new Date(Date.now() - 86400 * 1000).toISOString().slice(0, 10);
  const query = `(${handles.map(h => `from:${h.replace(/^@/, '')}`).join(' OR ')}) since:${since} -filter:replies`;
  return `https://x.com/search?q=${encodeURIComponent(query)}&f=live`;
};

const normalizeStoryKey = (item: FeedItem) => {
  const arxivMatch = `${item.url} ${item.title}`.match(/(\d{4}\.\d{4,5})/);
  if (arxivMatch) return `arxiv:${arxivMatch[1]}`;
  return item.title
    .toLowerCase()
    .replace(/^(show hn|launch hn|ask hn|tell hn):\s*/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .slice(0, 68);
};

const STARTER_PACKS = [
  { name: 'Transformers Authors', handles: ['@AshishVaswani', '@nikiparmar09', '@uszkoreit', '@LlionJones', '@aidangomez', '@lukaszkaiser', '@ilblackdragon', '@NoamShazeer'] },
  { name: 'Frontier Labs', handles: ['@OpenAI', '@GoogleDeepMind', '@AnthropicAI', '@xAI', '@MistralAI', '@ssi'] },
  { name: 'Open Source', handles: ['@karpathy', '@ylecun', '@soumithchintala', '@ClementDelangue', '@arthurmensch', '@Tim_Dettmers', '@tri_dao', '@realGeorgeHotz', '@huggingface', '@bfl_ml'] },
  { name: 'Safety & Alignment', handles: ['@DarioAmodei', '@DanAmodei', '@ch402', '@jackclarkSF', '@YoshuaBengio', '@DanHendrycks'] },
  { name: 'Design & Hardware', handles: ['@LoveFrom', '@jsngr', '@cvalenzuelab', '@midjourney', '@rauchg', '@imranchaudhri'] },
];

const getBadgeColor = (label: string) => {
  const colors: Record<string, string> = {
    'Frontier': 'bg-purple-900/40 text-purple-300 border-purple-700/50',
    'Open Source': 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50',
    'Infrastructure': 'bg-blue-900/40 text-blue-300 border-blue-700/50',
    'Edge': 'bg-orange-900/40 text-orange-300 border-orange-700/50',
    'Architecture': 'bg-indigo-900/40 text-indigo-300 border-indigo-700/50',
    'Scaling': 'bg-red-900/40 text-red-300 border-red-700/50',
    'Reasoning': 'bg-cyan-900/40 text-cyan-300 border-cyan-700/50',
    'Safety': 'bg-yellow-900/40 text-yellow-300 border-yellow-700/50',
    'Robotics': 'bg-pink-900/40 text-pink-300 border-pink-700/50',
    'Hardware & HCI': 'bg-amber-900/40 text-amber-300 border-amber-700/50',
    'Product UI/UX': 'bg-teal-900/40 text-teal-300 border-teal-700/50',
    'Generative Art': 'bg-fuchsia-900/40 text-fuchsia-300 border-fuchsia-700/50',
    'Creative Tools': 'bg-violet-900/40 text-violet-300 border-violet-700/50',
    'TechCrunch': 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50',
    'Hacker News': 'bg-orange-900/40 text-orange-300 border-orange-700/50',
    'The Verge': 'bg-pink-900/40 text-pink-300 border-pink-700/50',
    'MIT Tech Review': 'bg-cyan-900/40 text-cyan-300 border-cyan-700/50',
    'Hugging Face': 'bg-yellow-900/40 text-yellow-300 border-yellow-700/50',
    'arXiv': 'bg-red-900/40 text-red-300 border-red-700/50',
    'Pioneer Blogs': 'bg-indigo-900/50 text-indigo-300 border-indigo-600/60',
    'GitHub Releases': 'bg-teal-900/50 text-teal-200 border-teal-500/60',
  };
  return colors[label] || 'bg-slate-800 text-slate-300 border-slate-600';
};

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase())
    .join('');

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStored(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatRelativeTime = (iso: string) => {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (isNaN(diffMs) || diffMs < 0) return 'just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const Card = ({ item, isAdded, isFollowed, hasNote, mentionCount, onToggle, onToggleFollow, onOpenDetail, type }: any) => {
  const selectedRing = isAdded ? 'ring-1 ring-emerald-500/60 border-emerald-600/50 bg-slate-900/90' : '';
  const btnClass = isAdded
    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/30'
    : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-neon-blue hover:border-neon-blue hover:text-white';

  const followClass = isFollowed
    ? 'bg-sky-900/40 text-sky-300 border-sky-700/60'
    : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700';

  const handleCardKeyDown = (e: React.KeyboardEvent) => {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onOpenDetail(item);
    }
  };

  if (type === 'companies') {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetail(item)}
        onKeyDown={handleCardKeyDown}
        aria-label={`Open ${item.name} details and notes`}
        className={`cyber-card glass-panel rounded-xl p-5 flex flex-col h-full group border-t-2 border-t-slate-700 hover:border-t-neon-purple cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-purple ${selectedRing}`}
      >
        <div className="flex justify-between items-start mb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-lg bg-slate-800/90 flex items-center justify-center text-purple-400 border border-slate-700 group-hover:border-neon-purple transition-colors">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d={item.icon || 'M12 2L2 7l10 5 10-5-10-5z'} /></svg>
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base text-white group-hover:text-neon-purple transition-colors truncate flex items-center gap-1.5">
                {item.name}
                {item.isCustom && <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">Custom</span>}
              </h3>
              <p className="text-xs font-mono text-neon-blue/90 truncate">{item.xHandle}</p>
            </div>
          </div>
          <a
            href={`https://x.com/${item.xHandle.replace('@', '')}`}
            target="_blank"
            rel="noreferrer"
            onClick={e => e.stopPropagation()}
            aria-label={`Open ${item.name} on X`}
            title={`Open ${item.name} on X`}
            className="text-slate-300 hover:text-white px-2.5 py-1 rounded-md bg-slate-800/70 border border-slate-700/70 hover:border-slate-500 text-[11px] font-mono transition-colors shrink-0"
          >
            𝕏 ↗
          </a>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getBadgeColor(item.tier)}`}>{item.tier}</span>
          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium border bg-slate-800/80 text-slate-300 border-slate-700">{item.focus}</span>
          {mentionCount > 0 && <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-neon-blue/15 text-neon-blue border border-neon-blue/40">📡 {mentionCount} news</span>}
          {hasNote && <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-900/30 text-amber-300 border border-amber-700/40">✎ Note</span>}
        </div>
        <div className="flex justify-between items-center mt-auto pt-3.5 border-t border-slate-800/60 gap-2">
          <button
            type="button"
            aria-pressed={isFollowed}
            onClick={(e) => { e.stopPropagation(); onToggleFollow(item.xHandle); }}
            className={`px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg text-xs font-medium border transition-all ${followClass}`}
          >
            {isFollowed ? '✓ Following' : '+ Follow'}
          </button>
          <span className="text-[11px] font-mono text-slate-400 group-hover:text-slate-200 transition-colors hidden sm:inline">Notes →</span>
          <button
            type="button"
            aria-pressed={isAdded}
            onClick={(e) => { e.stopPropagation(); onToggle(item.xHandle); }}
            className={`px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg text-xs font-semibold transition-all flex items-center gap-1 border ${btnClass}`}
          >
            {isAdded ? '✓ In Tray' : '+ Tray'}
          </button>
        </div>
      </div>
    );
  }

  const avatarGradient = type === 'creators'
    ? 'from-amber-500/20 to-fuchsia-500/20 text-amber-300 border-amber-500/30'
    : 'from-neon-blue/20 to-indigo-500/20 text-sky-300 border-neon-blue/30';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenDetail(item)}
      onKeyDown={handleCardKeyDown}
      aria-label={`Open ${item.name} details and notes`}
      className={`cyber-card glass-panel rounded-xl p-5 flex flex-col h-full group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-blue ${type === 'creators' ? 'border-t-2 border-t-slate-700 hover:border-t-amber-500' : 'border-t-2 border-t-slate-800 hover:border-t-neon-blue'} ${selectedRing}`}
    >
      <div className="flex justify-between items-start gap-2 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 shrink-0 rounded-lg bg-gradient-to-br ${avatarGradient} border flex items-center justify-center font-bold text-xs tracking-wider`}>
            {getInitials(item.name)}
          </div>
          <div className="min-w-0">
            <h3 className={`font-bold text-base text-white transition-colors truncate flex items-center gap-1.5 ${type === 'creators' ? 'group-hover:text-amber-400' : 'group-hover:text-neon-blue'}`}>
              {item.name}
              {item.isCustom && <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">Custom</span>}
            </h3>
            <p className="text-xs text-slate-400 truncate">{item.affiliation}</p>
            <p className="text-[11px] font-mono text-neon-blue/90 truncate">{item.xHandle}</p>
          </div>
        </div>
        <a
          href={`https://x.com/${item.xHandle.replace('@', '')}`}
          target="_blank"
          rel="noreferrer"
          onClick={e => e.stopPropagation()}
          aria-label={`Open ${item.name} on X`}
          title={`Open ${item.name} on X`}
          className="text-slate-300 hover:text-white px-2.5 py-1 rounded-md bg-slate-800/70 border border-slate-700/70 hover:border-slate-500 text-[11px] font-mono transition-colors shrink-0"
        >
          𝕏 ↗
        </a>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getBadgeColor(item.impactArea)}`}>
          {item.impactArea}
        </span>
        {mentionCount > 0 && <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-neon-blue/15 text-neon-blue border border-neon-blue/40">📡 {mentionCount} news</span>}
        {hasNote && <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-900/30 text-amber-300 border border-amber-700/40">✎ Note</span>}
      </div>
      <p className="text-xs text-slate-300/90 flex-grow mb-5 leading-relaxed line-clamp-3">{item.description}</p>
      <div className="flex justify-between items-center mt-auto pt-3.5 border-t border-slate-800/60 gap-2">
        <button
          type="button"
          aria-pressed={isFollowed}
          onClick={(e) => { e.stopPropagation(); onToggleFollow(item.xHandle); }}
          className={`px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg text-xs font-medium border transition-all ${followClass}`}
        >
          {isFollowed ? '✓ Following' : '+ Follow'}
        </button>
        <span className="text-[11px] font-mono text-slate-400 group-hover:text-slate-200 transition-colors hidden sm:inline">Notes →</span>
        <button
          type="button"
          aria-pressed={isAdded}
          onClick={(e) => { e.stopPropagation(); onToggle(item.xHandle); }}
          className={`px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg text-xs font-semibold transition-all flex items-center gap-1 border ${btnClass}`}
        >
          {isAdded ? '✓ In Tray' : '+ Tray'}
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const [tab, setTab] = useState<TabType>('people');
  const [peopleKind, setPeopleKind] = useState<PeopleKind>('engineers');
  const [viewMode, setViewMode] = useState<ViewMode>(() => loadStored<ViewMode>('ai_universe_view', 'grid'));
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'default' | 'az' | 'za' | 'mentions'>('default');
  const [hideFollowed, setHideFollowed] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const slashFocusAtRef = useRef<number>(0);
  const modalRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // Live Portal Feed State
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedFetchedAt, setFeedFetchedAt] = useState<string | null>(null);
  const [portalFilter, setPortalFilter] = useState<PortalSource>('All');
  const [onlyMyEcosystem, setOnlyMyEcosystem] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyWatchlist, setOnlyWatchlist] = useState(false);
  const [onlyStackMatches, setOnlyStackMatches] = useState(false);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [onlyInnerCircle, setOnlyInnerCircle] = useState(false);
  const [lastCaughtUpAt, setLastCaughtUpAt] = useState<string | null>(() =>
    loadStored<string | null>('ai_universe_last_caught_up', null)
  );
  const [watchedRepos, setWatchedRepos] = useState<string[]>(() =>
    loadStored<string[]>('ai_universe_watched_repos', DEFAULT_WATCHED_REPOS)
  );
  const [newRepoInput, setNewRepoInput] = useState('');
  const [innerCircle, setInnerCircle] = useState<Set<string>>(() =>
    new Set(loadStored<string[]>('ai_universe_inner_circle', []))
  );
  const [trackBuildLogs, setTrackBuildLogs] = useState<Record<string, TrackBuildLog>>(() =>
    loadStored<Record<string, TrackBuildLog>>('ai_universe_track_logs', {})
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [customStartups, setCustomStartups] = useState<StartupTeardown[]>(() =>
    loadStored<StartupTeardown[]>('ai_universe_custom_startups', [])
  );
  const [isAddStartupOpen, setIsAddStartupOpen] = useState(false);
  const [isSyncOpen, setIsSyncOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<Set<string>>(() => new Set(loadStored<string[]>('ai_universe_bookmarks', [])));
  const [watchlist, setWatchlist] = useState<string[]>(() =>
    loadStored<string[]>('ai_universe_watchlist', ['agents', 'mcp', 'rlhf', 'robotics', 'reasoning', 'open-weight'])
  );
  const [newKeyword, setNewKeyword] = useState('');

  const [tray, setTray] = useState<Set<string>>(() => new Set(loadStored<string[]>('ai_universe_tray', [])));
  const [savedLists, setSavedLists] = useState<Record<string, string[]>>(() =>
    loadStored<Record<string, string[]>>('ai_universe_saved_lists', {
      'Daily Frontier': ['@sama', '@DarioAmodei', '@demishassabis', '@karpathy', '@miramurati'],
      'Open Source Core': ['@ylecun', '@soumithchintala', '@ClementDelangue', '@simonw', '@natolambert']
    })
  );
  const [listNameInput, setListNameInput] = useState('');
  const [followed, setFollowed] = useState<Set<string>>(() => new Set(loadStored<string[]>('ai_universe_followed', [])));
  const [notes, setNotes] = useState<Record<string, string>>(() => loadStored<Record<string, string>>('ai_universe_notes', {}));
  const [customItems, setCustomItems] = useState<{ engineers: any[]; companies: any[]; creators: any[] }>(() =>
    loadStored('ai_universe_custom', { engineers: [], companies: [], creators: [] })
  );
  const [studiedStartups, setStudiedStartups] = useState<Set<string>>(() =>
    new Set(loadStored<string[]>('ai_universe_studied_startups', []))
  );
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>(() =>
    loadStored<Record<string, boolean>>('ai_universe_milestones', {})
  );

  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<any | null>(null);
  const [detailStartup, setDetailStartup] = useState<StartupTeardown | null>(null);
  const [detailTrack, setDetailTrack] = useState<BuilderTrack | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [toastUndo, setToastUndo] = useState<{ label: string; run: () => void } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [diskSyncStatus, setDiskSyncStatus] = useState<'loading' | 'saved' | 'saving' | 'offline'>('loading');
  const diskHydratedRef = useRef(false);
  const skipNextDiskSaveRef = useRef(false);
  const [showStarterPacks, setShowStarterPacks] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [showWatchlist, setShowWatchlist] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  const [newForm, setNewForm] = useState({
    category: 'engineers' as Exclude<PeopleKind, 'all'>,
    name: '',
    affiliation: '',
    xHandle: '',
    tag: 'Architecture',
    description: ''
  });

  useEffect(() => { saveStored('ai_universe_view', viewMode); }, [viewMode]);
  useEffect(() => { saveStored('ai_universe_tray', [...tray]); }, [tray]);
  useEffect(() => { saveStored('ai_universe_followed', [...followed]); }, [followed]);
  useEffect(() => { saveStored('ai_universe_notes', notes); }, [notes]);
  useEffect(() => { saveStored('ai_universe_custom', customItems); }, [customItems]);
  useEffect(() => { saveStored('ai_universe_bookmarks', [...bookmarks]); }, [bookmarks]);
  useEffect(() => { saveStored('ai_universe_watchlist', watchlist); }, [watchlist]);
  useEffect(() => { saveStored('ai_universe_saved_lists', savedLists); }, [savedLists]);
  useEffect(() => { saveStored('ai_universe_studied_startups', [...studiedStartups]); }, [studiedStartups]);
  useEffect(() => { saveStored('ai_universe_milestones', completedMilestones); }, [completedMilestones]);
  useEffect(() => { saveStored('ai_universe_last_caught_up', lastCaughtUpAt); }, [lastCaughtUpAt]);
  useEffect(() => { saveStored('ai_universe_watched_repos', watchedRepos); }, [watchedRepos]);
  useEffect(() => { saveStored('ai_universe_inner_circle', [...innerCircle]); }, [innerCircle]);
  useEffect(() => { saveStored('ai_universe_track_logs', trackBuildLogs); }, [trackBuildLogs]);
  useEffect(() => { saveStored('ai_universe_custom_startups', customStartups); }, [customStartups]);

  // Hydrate tray & deep links (?handles=, ?tab=, ?startup=, ?track=, ?person=) on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawTab = params.get('tab');
    if (rawTab === 'people' || rawTab === 'feed' || rawTab === 'startups' || rawTab === 'tracks') {
      setTab(rawTab);
    }
    const startupId = params.get('startup');
    if (startupId) {
      const found = baseStartups.find(s => s.id === startupId);
      if (found) {
        setTab('startups');
        setDetailStartup(found);
      }
    }
    const trackId = params.get('track');
    if (trackId) {
      const found = baseTracks.find(t => t.id === trackId);
      if (found) {
        setTab('tracks');
        setDetailTrack(found);
      }
    }
    const personParam = params.get('person');
    if (personParam) {
      const normalized = personParam.startsWith('@') ? personParam.toLowerCase() : `@${personParam.toLowerCase()}`;
      const found = [...baseEngineers, ...baseCompanies, ...baseCreators].find(
        p => p.xHandle.toLowerCase() === normalized
      );
      if (found) {
        setTab('people');
        setDetailItem(found);
      }
    }
    const raw = params.get('handles');
    if (!raw) return;
    const handles = raw
      .split(',')
      .map(h => h.trim())
      .filter(Boolean)
      .map(h => (h.startsWith('@') ? h : `@${h}`));
    if (handles.length === 0) return;
    setTray(new Set(handles));
    setIsTrayOpen(true);
    setToast(`Loaded ${handles.length} shared handle${handles.length === 1 ? '' : 's'} from URL`);
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, []);

  // Hydrate workspace state from local disk (/api/state) on mount
  useEffect(() => {
    let active = true;
    fetch('/api/state')
      .then(res => (res.ok ? res.json() : Promise.reject(new Error('offline'))))
      .then(data => {
        if (!active) return;
        if (data.exists && data.state && typeof data.state === 'object') {
          const s = data.state;
          skipNextDiskSaveRef.current = true;
          if (s.viewMode === 'grid' || s.viewMode === 'compact') setViewMode(s.viewMode);
          const hasSharedHandles = Boolean(new URLSearchParams(window.location.search).get('handles'));
          if (Array.isArray(s.tray) && !hasSharedHandles) setTray(new Set(s.tray));
          if (Array.isArray(s.followed)) setFollowed(new Set(s.followed));
          if (s.notes && typeof s.notes === 'object') setNotes(s.notes);
          if (s.customItems && typeof s.customItems === 'object') setCustomItems(s.customItems);
          if (Array.isArray(s.bookmarks)) setBookmarks(new Set(s.bookmarks));
          if (Array.isArray(s.watchlist)) setWatchlist(s.watchlist);
          if (s.savedLists && typeof s.savedLists === 'object') setSavedLists(s.savedLists);
          if (Array.isArray(s.studiedStartups)) setStudiedStartups(new Set(s.studiedStartups));
          if (s.completedMilestones && typeof s.completedMilestones === 'object') setCompletedMilestones(s.completedMilestones);
          if (typeof s.lastCaughtUpAt === 'string' || s.lastCaughtUpAt === null) setLastCaughtUpAt(s.lastCaughtUpAt);
          if (Array.isArray(s.watchedRepos) && s.watchedRepos.length > 0) setWatchedRepos(s.watchedRepos);
          if (Array.isArray(s.innerCircle)) setInnerCircle(new Set(s.innerCircle));
          if (s.trackBuildLogs && typeof s.trackBuildLogs === 'object') setTrackBuildLogs(s.trackBuildLogs);
          if (Array.isArray(s.customStartups)) setCustomStartups(s.customStartups);
          diskHydratedRef.current = true;
          setDiskSyncStatus('saved');
        } else {
          // First run: seed disk file from current localStorage/default state
          diskHydratedRef.current = true;
          setDiskSyncStatus('saving');
          fetch('/api/state', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              version: 4,
              updatedAt: new Date().toISOString(),
              viewMode,
              tray: [...tray],
              followed: [...followed],
              notes,
              customItems,
              bookmarks: [...bookmarks],
              watchlist,
              savedLists,
              studiedStartups: [...studiedStartups],
              completedMilestones,
              lastCaughtUpAt,
              watchedRepos,
              innerCircle: [...innerCircle],
              trackBuildLogs,
              customStartups,
            }),
          })
            .then(r => { if (active) setDiskSyncStatus(r.ok ? 'saved' : 'offline'); })
            .catch(() => { if (active) setDiskSyncStatus('offline'); });
        }
      })
      .catch(() => {
        if (active) {
          diskHydratedRef.current = true;
          setDiskSyncStatus('offline');
        }
      });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced auto-save to local disk (/api/state) whenever workspace state changes
  useEffect(() => {
    if (!diskHydratedRef.current || diskSyncStatus === 'offline') return;
    if (skipNextDiskSaveRef.current) {
      skipNextDiskSaveRef.current = false;
      return;
    }
    setDiskSyncStatus('saving');
    const timer = setTimeout(() => {
      fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          version: 4,
          updatedAt: new Date().toISOString(),
          viewMode,
          tray: [...tray],
          followed: [...followed],
          notes,
          customItems,
          bookmarks: [...bookmarks],
          watchlist,
          savedLists,
          studiedStartups: [...studiedStartups],
          completedMilestones,
          lastCaughtUpAt,
          watchedRepos,
          innerCircle: [...innerCircle],
          trackBuildLogs,
          customStartups,
        }),
      })
        .then(r => setDiskSyncStatus(r.ok ? 'saved' : 'offline'))
        .catch(() => setDiskSyncStatus('offline'));
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, tray, followed, notes, customItems, bookmarks, watchlist, savedLists, studiedStartups, completedMilestones, lastCaughtUpAt, watchedRepos, innerCircle, trackBuildLogs, customStartups]);

  useEffect(() => {
    const isOpen = Boolean(detailItem || detailStartup || detailTrack || isAddOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';

    if (isOpen) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      const timer = setTimeout(() => {
        const container = modalRef.current;
        if (!container) return;
        const focusables = container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        focusables[0]?.focus();
      }, 0);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
      };
    }

    if (lastFocusedRef.current) {
      lastFocusedRef.current.focus();
      lastFocusedRef.current = null;
    }
    return () => { document.body.style.overflow = ''; };
  }, [detailItem, detailStartup, detailTrack, isAddOpen]);

  const handleModalKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !modalRef.current) return;
    const focusables = Array.from(
      modalRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // Global Keyboard Shortcuts: '/' or Ctrl+K focuses search, Esc closes modals, 1-4 switches tabs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
      );
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        setIsPaletteOpen(v => !v);
      } else if (e.key === '/' && !inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        slashFocusAtRef.current = Date.now();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        if (isPaletteOpen) setIsPaletteOpen(false);
        else if (isSyncOpen) setIsSyncOpen(false);
        else if (isAddStartupOpen) setIsAddStartupOpen(false);
        else if (isCompareOpen) setIsCompareOpen(false);
        else if (detailItem) setDetailItem(null);
        else if (detailStartup) setDetailStartup(null);
        else if (detailTrack) setDetailTrack(null);
        else if (isAddOpen) setIsAddOpen(false);
        else if (isTrayOpen) setIsTrayOpen(false);
        else if (inInput && target) target.blur();
      } else if (!inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key === '1') { setTab('people'); setFilter('All'); }
        if (e.key === '2') { setTab('feed'); }
        if (e.key === '3') { setTab('startups'); }
        if (e.key === '4') { setTab('tracks'); }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isPaletteOpen, detailItem, detailStartup, detailTrack, isAddOpen, isTrayOpen]);

  const showToast = (msg: string, undoAction?: { label: string; run: () => void }) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(msg);
    setToastUndo(undoAction || null);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      setToastUndo(null);
    }, undoAction ? 5000 : 2600);
  };

  const engineers = useMemo(() => [...customItems.engineers, ...baseEngineers].map(e => ({ ...e, _kind: 'engineers' as const })), [customItems.engineers]);
  const companies = useMemo(() => [...customItems.companies, ...baseCompanies].map(c => ({ ...c, _kind: 'companies' as const })), [customItems.companies]);
  const creators = useMemo(() => [...customItems.creators, ...baseCreators].map(c => ({ ...c, _kind: 'creators' as const })), [customItems.creators]);
  const allEntities = useMemo(() => [...engineers, ...companies, ...creators], [companies, engineers, creators]);
  const entityByHandle = useMemo(() => {
    const map: Record<string, any> = {};
    allEntities.forEach(e => { if (!map[e.xHandle]) map[e.xHandle] = e; });
    return map;
  }, [allEntities]);

  const fetchFeeds = useCallback(async (force = false, repoOverride?: string[]) => {
    setFeedLoading(true);
    try {
      const reposToUse = repoOverride || watchedRepos;
      const params = new URLSearchParams();
      if (force) params.set('refresh', '1');
      if (reposToUse.length > 0) params.set('repos', reposToUse.join(','));
      const qs = params.toString();
      const res = await fetch(`/api/feeds${qs ? `?${qs}` : ''}`);
      const data = await res.json();
      if (Array.isArray(data.items)) {
        setFeedItems(data.items);
        setFeedFetchedAt(data.fetchedAt || new Date().toISOString());
        if (force) showToast(`Synced ${data.items.length} stories across 8 sources`);
      }
    } catch {
      showToast('Could not reach live feed endpoint');
    } finally {
      setFeedLoading(false);
    }
  }, [watchedRepos]);

  useEffect(() => {
    fetchFeeds(false);
  }, [fetchFeeds]);

  // Entity Linking Matcher + Cross-Source Convergence Deduplication
  const { enrichedFeeds, mentionsByHandle } = useMemo(() => {
    const byHandle: Record<string, FeedItem[]> = {};
    const commonLastNames = new Set(['smith', 'jones', 'brown', 'clark', 'silver', 'chase', 'singer', 'stein', 'dean', 'wei', 'fan', 'chen', 'gu', 'le', 'ng']);
    const matchers = allEntities.map(ent => {
      const tokens: string[] = [ent.name.toLowerCase(), ent.xHandle.toLowerCase()];
      if (ent.name === 'Google DeepMind') tokens.push('deepmind', 'gemini', 'alphafold');
      if (ent.name === 'OpenAI') tokens.push('chatgpt', 'gpt-4', 'gpt-5', 'sora');
      if (ent.name === 'Anthropic') tokens.push('claude');
      if (ent.name === 'Meta AI') tokens.push('llama');
      if (ent.name === 'Mistral AI') tokens.push('mistral');
      if (ent.name === 'Apple Machine Learning') tokens.push('apple intelligence');
      if (ent.name === 'Black Forest Labs') tokens.push('flux.1');
      if (ent.name === 'Safe Superintelligence') tokens.push('safe superintelligence');
      const parts = ent.name.split(' ');
      const last = parts[parts.length - 1]?.toLowerCase();
      if (parts.length >= 2 && last && last.length >= 5 && !commonLastNames.has(last)) {
        tokens.push(last);
      }
      const regexes = tokens.map(t => new RegExp(`(?<![a-z0-9])${escapeRegExp(t)}(?![a-z0-9])`, 'i'));
      return { ent, regexes };
    });

    const dedupMap = new Map<string, any>();
    for (const item of feedItems) {
      const text = `${item.title} ${item.summary} ${item.author || ''}`;
      const matched: any[] = [];
      const seenHandles = new Set<string>();
      for (const { ent, regexes } of matchers) {
        if (seenHandles.has(ent.xHandle)) continue;
        if (regexes.some(rx => rx.test(text))) {
          seenHandles.add(ent.xHandle);
          matched.push(ent);
          if (!byHandle[ent.xHandle]) byHandle[ent.xHandle] = [];
          byHandle[ent.xHandle].push(item);
        }
      }
      const lowerText = text.toLowerCase();
      const matchedKeywords = watchlist.filter(kw => lowerText.includes(kw.toLowerCase()));
      const matchedStartups = baseStartups.filter(st => {
        const tokens = st.matchTokens?.length ? st.matchTokens : [st.name];
        return tokens.some(tok => {
          const clean = tok?.trim();
          if (!clean) return false;
          const rx = new RegExp(`(?<![a-z0-9])${escapeRegExp(clean)}(?![a-z0-9])`, 'i');
          return rx.test(text);
        });
      });

      const key = item.source === 'GitHub Releases' ? item.id : normalizeStoryKey(item);
      const existing = dedupMap.get(key);
      if (existing && key.length >= 16) {
        if (!existing.convergedSources.includes(item.source)) {
          existing.convergedSources.push(item.source);
        }
        const existingHandles = new Set(existing.matchedEntities.map((e: any) => e.xHandle));
        matched.forEach(m => { if (!existingHandles.has(m.xHandle)) existing.matchedEntities.push(m); });
        existing.matchedKeywords = Array.from(new Set([...existing.matchedKeywords, ...matchedKeywords]));
      } else {
        dedupMap.set(key, {
          ...item,
          matchedEntities: matched,
          matchedKeywords,
          matchedStartups,
          convergedSources: [item.source],
        });
      }
    }

    return { enrichedFeeds: Array.from(dedupMap.values()), mentionsByHandle: byHandle };
  }, [feedItems, allEntities, watchlist]);

  const handleToggleTray = (handle: string) => {
    setTray(prev => {
      const next = new Set(prev);
      if (next.has(handle)) next.delete(handle);
      else next.add(handle);
      return next;
    });
  };

  const handleToggleFollow = (handle: string) => {
    setFollowed(prev => {
      const next = new Set(prev);
      if (next.has(handle)) next.delete(handle);
      else next.add(handle);
      return next;
    });
  };

  const handleToggleInnerCircle = (handle: string) => {
    setInnerCircle(prev => {
      const next = new Set(prev);
      if (next.has(handle)) {
        next.delete(handle);
        showToast(`Removed ${handle} from Inner Circle`);
      } else {
        next.add(handle);
        showToast(`Pinned ${handle} to Inner Circle`);
      }
      return next;
    });
  };

  const handleMarkCaughtUp = () => {
    const prev = lastCaughtUpAt;
    const now = new Date().toISOString();
    setLastCaughtUpAt(now);
    setOnlyUnread(false);
    showToast('All caught up! Tracking new items from now', {
      label: 'Undo',
      run: () => setLastCaughtUpAt(prev),
    });
  };

  const handleAddWatchedRepo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newRepoInput.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
    if (!/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(cleaned)) {
      showToast('Use owner/repo format (e.g. anthropics/claude-code)');
      return;
    }
    if (watchedRepos.includes(cleaned)) {
      setNewRepoInput('');
      return;
    }
    if (watchedRepos.length >= 12) {
      showToast('Max 12 watched repos (remove one first)');
      return;
    }
    const next = [...watchedRepos, cleaned];
    setWatchedRepos(next);
    setNewRepoInput('');
    showToast(`Watching ${cleaned} releases`);
    fetchFeeds(true, next);
  };

  const handleRemoveWatchedRepo = (repo: string) => {
    const next = watchedRepos.filter(r => r !== repo);
    setWatchedRepos(next);
    showToast(`Stopped watching ${repo}`);
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 3) {
        showToast('Max 3 startups in comparator — remove one first');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleUpdateBuildLog = (trackId: string, patch: TrackBuildLog) => {
    setTrackBuildLogs(prev => ({ ...prev, [trackId]: patch }));
  };

  const handleCopyDeepLink = async (url: string, label: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Copied link to ${label}`);
    } catch {
      showToast('Clipboard copy failed');
    }
  };

  const handleExportBuildLogMarkdown = async () => {
    const lines: string[] = ['# My AI Engineering Builds & Stack (Neural Atlas)', ''];
    baseTracks.forEach(t => {
      const done = t.milestones.filter(m => Boolean(completedMilestones[m.id])).length;
      const log = trackBuildLogs[t.id];
      if (done === 0 && !log?.repoUrl && !log?.notes) return;
      lines.push(`## ${t.title} (${done}/${t.milestones.length} milestones)`);
      if (log?.repoUrl) lines.push(`- **Repo:** ${log.repoUrl}`);
      if (log?.demoUrl) lines.push(`- **Demo:** ${log.demoUrl}`);
      if (log?.notes) lines.push(`- **Notes:** ${log.notes}`);
      lines.push('');
    });
    if (studiedStartups.size > 0) {
      lines.push('## Studied Startup Stacks');
      baseStartups.filter(s => studiedStartups.has(s.id)).forEach(s => {
        lines.push(`- **${s.name}** (${s.cohort}): ${s.builderTakeaway}`);
      });
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Copied Markdown build portfolio to clipboard');
    } catch {
      showToast('Clipboard copy failed');
    }
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarks(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const applyStarterPack = (pack: { name: string; handles: string[] }) => {
    setTray(prev => {
      const next = new Set(prev);
      pack.handles.forEach(h => next.add(h));
      return next;
    });
    showToast(`Added "${pack.name}" (${pack.handles.length} handles) to tray`);
  };

  const handleToggleStudied = (id: string) => {
    setStudiedStartups(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddFoundersToTray = (startup: StartupTeardown) => {
    setTray(prev => {
      const next = new Set(prev);
      startup.founderHandles.forEach(h => next.add(h));
      return next;
    });
    showToast(`Added ${startup.name} founders (${startup.founderHandles.length}) to tray`);
  };

  const allStartups = useMemo(() => [...customStartups, ...baseStartups], [customStartups]);

  const startupsById = useMemo(() => {
    const map: Record<string, StartupTeardown> = {};
    allStartups.forEach(s => { map[s.id] = s; });
    return map;
  }, [allStartups]);

  const handleAddCustomStartup = (entry: StartupTeardown) => {
    setCustomStartups(prev => [entry, ...prev]);
    showToast(`Added "${entry.name}" to Startups & Stacks`);
  };

  const handleDeleteCustomStartup = (id: string) => {
    setCustomStartups(prev => prev.filter(s => s.id !== id));
    setCompareIds(prev => prev.filter(x => x !== id));
    showToast('Removed custom startup');
  };

  const tracksById = useMemo(() => {
    const map: Record<string, BuilderTrack> = {};
    baseTracks.forEach(t => { map[t.id] = t; });
    return map;
  }, []);

  const handleToggleMilestone = (milestoneId: string) => {
    setCompletedMilestones(prev => ({
      ...prev,
      [milestoneId]: !prev[milestoneId],
    }));
  };

  const handleSetTrackMilestones = (track: BuilderTrack, complete: boolean) => {
    const prevSnapshot = { ...completedMilestones };
    setCompletedMilestones(prev => {
      const next = { ...prev };
      track.milestones.forEach(m => {
        next[m.id] = complete;
      });
      return next;
    });
    showToast(
      complete ? `Marked "${track.title}" built` : `Reset milestones for "${track.title}"`,
      !complete ? { label: 'Undo', run: () => setCompletedMilestones(prevSnapshot) } : undefined
    );
  };

  const handleCopyTrackSpec = async (track: BuilderTrack) => {
    try {
      await navigator.clipboard.writeText(track.starterSpecMarkdown);
      showToast(`Copied GEMINI.md / CLAUDE.md spec for "${track.title}"`);
    } catch {
      showToast('Clipboard copy failed — use Download instead');
    }
  };

  const handleDownloadTrackSpec = (track: BuilderTrack, filename: 'GEMINI.md' | 'CLAUDE.md') => {
    const blob = new Blob([track.starterSpecMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${track.id}-${filename}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${track.id}-${filename}`);
  };

  const handleAddHandlesToTray = (handles: string[], label: string) => {
    setTray(prev => {
      const next = new Set(prev);
      handles.forEach(h => next.add(h));
      return next;
    });
    showToast(`Added ${handles.length} handles from "${label}" to X Tray`);
  };

  const openPersonCrossWing = (person: any) => {
    setSearch('');
    setTab('people');
    setDetailItem(person);
  };

  const openStartupCrossWing = (startup: StartupTeardown) => {
    setSearch('');
    setTab('startups');
    setDetailStartup(startup);
  };

  const openTrackCrossWing = (track: BuilderTrack) => {
    setSearch('');
    setTab('tracks');
    setDetailTrack(track);
  };

  const builtTracksCount = useMemo(
    () =>
      baseTracks.filter(
        t => t.milestones.length > 0 && t.milestones.every(m => Boolean(completedMilestones[m.id]))
      ).length,
    [completedMilestones]
  );

  const completedMilestonesCount = useMemo(
    () =>
      baseTracks.reduce(
        (acc, t) => acc + t.milestones.filter(m => Boolean(completedMilestones[m.id])).length,
        0
      ),
    [completedMilestones]
  );

  const totalMilestonesCount = useMemo(
    () => baseTracks.reduce((acc, t) => acc + t.milestones.length, 0),
    []
  );

  const activeCategoryList = useMemo(
    () =>
      peopleKind === 'all'
        ? allEntities
        : peopleKind === 'engineers'
        ? engineers
        : peopleKind === 'companies'
        ? companies
        : creators,
    [peopleKind, allEntities, engineers, companies, creators]
  );

  // Category counts for the 1-click filter pill bar (synced with Hide Followed)
  const filterCounts = useMemo(() => {
    const baseList = hideFollowed
      ? activeCategoryList.filter(item => !followed.has(item.xHandle))
      : activeCategoryList;
    const counts: Record<string, number> = { All: baseList.length };
    for (const item of baseList) {
      const key = item._kind === 'companies' ? item.tier : item.impactArea;
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [activeCategoryList, hideFollowed, followed]);

  const portalCounts = useMemo(() => {
    const counts: Record<string, number> = { All: enrichedFeeds.length };
    for (const f of enrichedFeeds) {
      counts[f.source] = (counts[f.source] || 0) + 1;
    }
    return counts;
  }, [enrichedFeeds]);

  const filteredData = useMemo(() => {
    let data: any[] = activeCategoryList;
    if (search) {
      const s = search.toLowerCase();
      data = data.filter(item =>
        (item.name + ' ' + (item.affiliation || item.focus) + ' ' + item.xHandle + ' ' + (item.description || '')).toLowerCase().includes(s)
      );
    }
    if (filter !== 'All') {
      data = data.filter(item => (item._kind === 'companies' ? item.tier : item.impactArea) === filter);
    }
    if (hideFollowed) {
      data = data.filter(item => !followed.has(item.xHandle));
    }
    if (onlyInnerCircle) {
      data = data.filter(item => innerCircle.has(item.xHandle));
    }
    if (sortBy === 'az') {
      data = [...data].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'za') {
      data = [...data].sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortBy === 'mentions') {
      data = [...data].sort((a, b) => (mentionsByHandle[b.xHandle]?.length || 0) - (mentionsByHandle[a.xHandle]?.length || 0));
    }
    return data;
  }, [activeCategoryList, search, filter, sortBy, hideFollowed, onlyInnerCircle, innerCircle, followed, mentionsByHandle]);

  const filteredFeeds = useMemo(() => {
    let list = enrichedFeeds;
    if (portalFilter !== 'All') {
      list = list.filter(f => f.source === portalFilter || f.convergedSources?.includes(portalFilter));
    }
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(f =>
        (f.title + ' ' + f.summary + ' ' + f.source + ' ' + (f.author || '') + ' ' + f.matchedEntities.map((e: any) => e.name).join(' ')).toLowerCase().includes(s)
      );
    }
    if (onlyUnread && lastCaughtUpAt) {
      const cutoff = new Date(lastCaughtUpAt).getTime();
      list = list.filter(f => new Date(f.publishedAt).getTime() > cutoff);
    }
    if (onlyMyEcosystem) {
      list = list.filter(f => f.matchedEntities.some((e: any) => followed.has(e.xHandle) || tray.has(e.xHandle) || innerCircle.has(e.xHandle)));
    }
    if (onlyWatchlist) {
      list = list.filter((f: any) => f.matchedKeywords && f.matchedKeywords.length > 0);
    }
    if (onlyStackMatches) {
      list = list.filter((f: any) => f.matchedStartups && f.matchedStartups.length > 0);
    }
    if (onlyBookmarked) {
      list = list.filter(f => bookmarks.has(f.id));
    }
    return list;
  }, [enrichedFeeds, portalFilter, search, onlyUnread, lastCaughtUpAt, onlyMyEcosystem, onlyWatchlist, onlyStackMatches, onlyBookmarked, followed, tray, innerCircle, bookmarks]);

  const handleSelectAllVisible = () => {
    setTray(prev => {
      const next = new Set(prev);
      filteredData.forEach((item: any) => next.add(item.xHandle));
      return next;
    });
    showToast(`Added ${filteredData.length} visible handles to tray`);
  };

  const openFollowIntents = () => {
    const handles = Array.from(tray);
    if (handles.length > 5) {
      if (!confirm(`Opening ${handles.length} follow tabs at once. Make sure your browser pop-up blocker allows this!`)) return;
    }
    handles.forEach(h => {
      const cleanHandle = h.startsWith('@') ? h.substring(1) : h;
      window.open(`https://x.com/intent/follow?screen_name=${cleanHandle}`, '_blank');
    });
  };

  const markTrayFollowed = () => {
    setFollowed(prev => {
      const next = new Set(prev);
      tray.forEach(h => next.add(h));
      return next;
    });
    showToast(`Marked ${tray.size} accounts as followed`);
  };

  const downloadCSV = () => {
    const selectedEntities = allEntities.filter(e => tray.has(e.xHandle));
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Name,Handle,Affiliation/Tier,Impact/Focus,Followed,Note\n"
      + selectedEntities.map(e => {
        const note = (notes[e.xHandle] || '').replace(/"/g, '""');
        return `"${e.name}","${e.xHandle}","${e.affiliation || e.tier}","${e.impactArea || e.focus}","${followed.has(e.xHandle) ? 'Yes' : 'No'}","${note}"`;
      }).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "neural_atlas_x_list.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported CSV');
  };

  const handleAddProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.name.trim() || !newForm.xHandle.trim()) return;
    const formattedHandle = newForm.xHandle.trim().startsWith('@') ? newForm.xHandle.trim() : `@${newForm.xHandle.trim()}`;
    const id = `custom_${Date.now()}`;
    const entry = newForm.category === 'companies'
      ? { id, name: newForm.name.trim(), tier: newForm.tag, focus: newForm.affiliation.trim() || 'AI', xHandle: formattedHandle, isCustom: true, icon: 'M12 2L2 7l10 5 10-5-10-5z' }
      : { id, name: newForm.name.trim(), affiliation: newForm.affiliation.trim() || 'Independent', impactArea: newForm.tag, xHandle: formattedHandle, activeStatus: 'Active', description: newForm.description.trim() || 'Added via custom directory.', isCustom: true };

    setCustomItems(prev => ({
      ...prev,
      [newForm.category]: [entry, ...prev[newForm.category]]
    }));
    setTab('people');
    setPeopleKind(newForm.category);
    setFilter('All');
    setIsAddOpen(false);
    setNewForm({ category: 'engineers', name: '', affiliation: '', xHandle: '', tag: 'Architecture', description: '' });
    showToast(`Added ${entry.name}`);
  };

  const handleDeleteCustom = (item: any) => {
    setCustomItems(prev => ({
      engineers: prev.engineers.filter(x => x.id !== item.id),
      companies: prev.companies.filter(x => x.id !== item.id),
      creators: prev.creators.filter(x => x.id !== item.id),
    }));
    setDetailItem(null);
    showToast(`Removed ${item.name}`);
  };

  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    const kw = newKeyword.trim().toLowerCase();
    if (!kw || watchlist.includes(kw)) return;
    setWatchlist(prev => [...prev, kw]);
    setNewKeyword('');
    showToast(`Watching keyword "${kw}"`);
  };

  const handleRemoveKeyword = (kw: string) => {
    setWatchlist(prev => prev.filter(k => k !== kw));
  };

  const handleSaveNamedList = (e: React.FormEvent) => {
    e.preventDefault();
    const name = listNameInput.trim();
    if (!name || tray.size === 0) return;
    setSavedLists(prev => ({ ...prev, [name]: [...tray] }));
    setListNameInput('');
    showToast(`Saved list "${name}" (${tray.size} handles)`);
  };

  const handleLoadNamedList = (name: string) => {
    const handles = savedLists[name] || [];
    setTray(new Set(handles));
    setIsTrayOpen(true);
    showToast(`Loaded "${name}" (${handles.length} handles)`);
  };

  const handleDeleteNamedList = (name: string) => {
    const previousList = savedLists[name];
    setSavedLists(prev => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
    showToast(
      `Deleted list "${name}"`,
      previousList ? { label: 'Undo', run: () => setSavedLists(prev => ({ ...prev, [name]: previousList })) } : undefined
    );
  };

  const buildWorkspacePayload = () => ({
    version: 5,
    exportedAt: new Date().toISOString(),
    tray: [...tray],
    followed: [...followed],
    notes,
    customItems,
    bookmarks: [...bookmarks],
    watchlist,
    savedLists,
    studiedStartups: [...studiedStartups],
    completedMilestones,
    lastCaughtUpAt,
    watchedRepos,
    innerCircle: [...innerCircle],
    trackBuildLogs,
    customStartups,
  });

  const restoreWorkspacePayload = (data: Record<string, any>) => {
    if (Array.isArray(data.tray)) setTray(new Set(data.tray));
    if (Array.isArray(data.followed)) setFollowed(new Set(data.followed));
    if (data.notes && typeof data.notes === 'object') setNotes(data.notes);
    if (data.customItems && typeof data.customItems === 'object') setCustomItems(data.customItems);
    if (Array.isArray(data.bookmarks)) setBookmarks(new Set(data.bookmarks));
    if (Array.isArray(data.watchlist)) setWatchlist(data.watchlist);
    if (data.savedLists && typeof data.savedLists === 'object') setSavedLists(data.savedLists);
    if (Array.isArray(data.studiedStartups)) setStudiedStartups(new Set(data.studiedStartups));
    if (data.completedMilestones && typeof data.completedMilestones === 'object') setCompletedMilestones(data.completedMilestones);
    if (typeof data.lastCaughtUpAt === 'string' || data.lastCaughtUpAt === null) setLastCaughtUpAt(data.lastCaughtUpAt);
    if (Array.isArray(data.watchedRepos) && data.watchedRepos.length > 0) setWatchedRepos(data.watchedRepos);
    if (Array.isArray(data.innerCircle)) setInnerCircle(new Set(data.innerCircle));
    if (data.trackBuildLogs && typeof data.trackBuildLogs === 'object') setTrackBuildLogs(data.trackBuildLogs);
    if (Array.isArray(data.customStartups)) setCustomStartups(data.customStartups);
    showToast('Restored workspace state');
  };

  const handleExportBackup = () => {
    const payload = buildWorkspacePayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neural_atlas_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded JSON backup');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        restoreWorkspacePayload(data);
      } catch {
        showToast('Invalid backup JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const watchlistHitCount = useMemo(
    () => enrichedFeeds.filter((f: any) => f.matchedKeywords?.length > 0).length,
    [enrichedFeeds]
  );
  const stackMatchCount = useMemo(
    () => enrichedFeeds.filter((f: any) => f.matchedStartups?.length > 0).length,
    [enrichedFeeds]
  );
  const unreadCount = useMemo(() => {
    if (!lastCaughtUpAt) return enrichedFeeds.length;
    const cutoff = new Date(lastCaughtUpAt).getTime();
    return enrichedFeeds.filter((f: any) => new Date(f.publishedAt).getTime() > cutoff).length;
  }, [enrichedFeeds, lastCaughtUpAt]);

  const totalUnique = new Set(allEntities.map(x => x.xHandle)).size;
  const currentFilters =
    peopleKind === 'engineers'
      ? engineerFilters
      : peopleKind === 'companies'
      ? companyFilters
      : peopleKind === 'creators'
      ? creatorFilters
      : ['All'];
  const detailMentions = detailItem ? (mentionsByHandle[detailItem.xHandle] || []) : [];
  const detailCanon = detailItem ? CANON_BY_HANDLE[detailItem.xHandle] : undefined;
  const detailRelatedStartups = useMemo(
    () =>
      detailItem
        ? baseStartups.filter(s => s.founderHandles.includes(detailItem.xHandle))
        : [],
    [detailItem]
  );
  const latestHeadline = enrichedFeeds[0];

  return (
    <>
      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-20 right-4 z-50 px-4 py-2.5 rounded-xl bg-slate-900/95 border border-neon-blue/60 text-white text-xs font-medium shadow-2xl flex items-center gap-2.5 whitespace-nowrap max-w-[90vw]">
          <span className="w-2 h-2 rounded-full bg-neon-blue animate-ping shrink-0"></span>
          <span className="truncate">{toast}</span>
          {toastUndo && (
            <button
              type="button"
              onClick={() => {
                toastUndo.run();
                setToast(null);
                setToastUndo(null);
              }}
              className="px-2 py-0.5 rounded bg-neon-blue/25 hover:bg-neon-blue/40 text-neon-blue border border-neon-blue/50 font-semibold transition-colors shrink-0"
            >
              {toastUndo.label}
            </button>
          )}
        </div>
      )}

      {/* Top Header (Sticky on Tablet/Desktop only to preserve mobile viewport) */}
      <header className="glass-panel md:sticky md:top-0 z-40 border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 shrink-0 rounded-xl bg-gradient-to-br from-neon-blue via-neon-purple to-amber-500 flex items-center justify-center font-extrabold text-xs text-white shadow-[0_0_18px_rgba(59,130,246,0.45)]">
              NA
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 leading-tight">
                Neural Atlas
              </h1>
              <p className="text-[11px] font-mono text-slate-400 hidden md:block truncate">
                {allEntities.length} Tracked · 7 Live Feeds · <button type="button" onClick={() => setIsPaletteOpen(true)} className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 transition-colors">⌘K Jump</button>
              </p>
            </div>
          </div>

          {/* Compact Dual Progress Telemetry & Workspace Controls */}
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-mono shrink-0">
            <button
              type="button"
              onClick={() => setTab('people')}
              className="px-2 py-1 rounded-lg bg-sky-950/40 hover:bg-sky-950/70 border border-sky-800/50 text-sky-300 flex items-center gap-1 transition-colors"
              title="Connected profiles followed"
            >
              ✓ {followed.size}/{totalUnique} <span className="hidden sm:inline text-sky-400/80">Connected</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('startups')}
              className="hidden md:flex px-2 py-1 rounded-lg bg-violet-950/40 hover:bg-violet-950/70 border border-violet-800/50 text-violet-300 items-center gap-1 transition-colors"
              title="Startup stack teardowns studied"
            >
              ⚡ {studiedStartups.size}/{baseStartups.length} <span className="hidden lg:inline text-violet-400/80">Studied</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('tracks')}
              className="px-2 py-1 rounded-lg bg-emerald-950/40 hover:bg-emerald-950/70 border border-emerald-800/50 text-emerald-300 flex items-center gap-1 transition-colors"
              title={`Builder Tracks built (${completedMilestonesCount}/${totalMilestonesCount} milestones completed)`}
            >
              🛠 {builtTracksCount}/{baseTracks.length} <span className="hidden sm:inline text-emerald-400/80">Built</span>
            </button>
            <span
              title={
                diskSyncStatus === 'saved'
                  ? 'Auto-saved to data/user-state.json on disk'
                  : diskSyncStatus === 'saving'
                  ? 'Saving workspace to disk…'
                  : 'Using browser localStorage only'
              }
              className={`px-2 py-1 rounded-lg border flex items-center gap-1 ${
                diskSyncStatus === 'saved'
                  ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300'
                  : diskSyncStatus === 'saving'
                  ? 'bg-amber-950/40 border-amber-800/50 text-amber-300'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${diskSyncStatus === 'saved' ? 'bg-emerald-400' : diskSyncStatus === 'saving' ? 'bg-amber-400 animate-pulse' : 'bg-slate-500'}`}></span>
              <span className="hidden sm:inline">{diskSyncStatus === 'saved' ? 'Disk' : diskSyncStatus === 'saving' ? 'Saving' : 'Local'}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsSyncOpen(true)}
              title="Multi-device private GitHub Gist Sync"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 font-sans text-xs transition-colors"
            >
              ☁ Sync
            </button>
            <button onClick={() => setIsAddOpen(true)} className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-neon-blue hover:bg-blue-600 text-white font-sans font-semibold transition-colors shadow-sm">
              + Add
            </button>
            <button
              onClick={handleExportBackup}
              aria-label="Export workspace JSON backup"
              title="Export workspace JSON backup"
              className="inline-flex items-center justify-center min-w-[30px] min-h-[30px] px-2 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 font-sans text-xs transition-colors"
            >
              <DownloadIcon className="w-3.5 h-3.5" />
            </button>
            <label
              aria-label="Restore workspace from JSON backup"
              title="Restore workspace from JSON backup"
              className="inline-flex items-center justify-center min-w-[30px] min-h-[30px] px-2 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 font-sans text-xs transition-colors cursor-pointer"
            >
              <UploadIcon className="w-3.5 h-3.5" />
              <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
            </label>
          </div>
        </div>
      </header>

      <main className={`flex-grow max-w-7xl mx-auto px-4 py-3.5 w-full transition-[padding] duration-200 ${isTrayOpen ? 'pb-80' : 'pb-24'}`}>
        {/* Live Pulse Ticker Strip on People Tab */}
        {tab === 'people' && latestHeadline && (
          <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800/90 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono text-[10px] font-bold uppercase shrink-0 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="hidden sm:inline">Live ·</span> {latestHeadline.source}
              </span>
              <a href={latestHeadline.url} target="_blank" rel="noreferrer" className="text-slate-300 hover:text-white truncate font-medium">
                {latestHeadline.title}
              </a>
            </div>
            <button onClick={() => setTab('feed')} className="text-neon-blue hover:underline font-medium shrink-0">
              Feed ({feedItems.length}) →
            </button>
          </div>
        )}

        {/* Starter Packs Strip (People Tab only; collapsed by default on mobile) */}
        {tab === 'people' && (
          <div className="mb-2.5">
            <div className="flex items-center justify-between md:hidden mb-1.5">
              <button
                onClick={() => setShowStarterPacks(!showStarterPacks)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 flex items-center gap-1.5"
              >
                ⚡ Starter Packs ({STARTER_PACKS.length}) <span>{showStarterPacks ? '▴' : '▾'}</span>
              </button>
            </div>
            {showStarterPacks && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-fade-right pr-8 pb-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 shrink-0 mr-1 hidden md:inline">Starter Packs:</span>
                {STARTER_PACKS.map(pack => (
                  <button
                    key={pack.name}
                    onClick={() => applyStarterPack(pack)}
                    className="px-3 py-1 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-neon-blue/60 text-xs text-slate-300 hover:text-white transition-all whitespace-nowrap shrink-0"
                  >
                    + {pack.name} <span className="text-slate-400 font-mono">({pack.handles.length})</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Two-Wing Grouped Primary Navigation + Contextual Search/Controls Toolbar */}
        <div className="flex flex-col gap-2.5 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Wing A: Connect & Pulse */}
            <div className="flex items-center p-1 bg-slate-900/90 rounded-xl border border-slate-800 gap-1" role="tablist" aria-label="Connect and Pulse">
              <span className="hidden xl:inline text-[10px] font-mono uppercase tracking-wider text-sky-400/80 px-2">
                Connect
              </span>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'people'}
                onClick={() => { setTab('people'); setFilter('All'); }}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  tab === 'people'
                    ? 'bg-slate-800 text-white shadow-sm ring-1 ring-sky-500/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                People <span className="px-1.5 py-0.5 rounded bg-slate-950/60 text-[11px] font-mono text-slate-300">{allEntities.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'feed'}
                onClick={() => setTab('feed')}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  tab === 'feed'
                    ? 'bg-neon-blue/20 text-neon-blue shadow-sm ring-1 ring-neon-blue/50'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Live Feed <span className="px-1.5 py-0.5 rounded bg-slate-950/60 text-[11px] font-mono">{feedItems.length}</span>
              </button>
            </div>

            {/* Wing B: Learn & Build */}
            <div className="flex items-center p-1 bg-slate-900/90 rounded-xl border border-slate-800 gap-1" role="tablist" aria-label="Learn and Build">
              <span className="hidden xl:inline text-[10px] font-mono uppercase tracking-wider text-violet-400/80 px-2">
                Build
              </span>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'startups'}
                onClick={() => setTab('startups')}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  tab === 'startups'
                    ? 'bg-violet-500/20 text-violet-200 shadow-sm ring-1 ring-violet-500/50'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Startups & Stacks <span className="px-1.5 py-0.5 rounded bg-slate-950/60 text-[11px] font-mono">{baseStartups.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'tracks'}
                onClick={() => setTab('tracks')}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  tab === 'tracks'
                    ? 'bg-emerald-500/20 text-emerald-200 shadow-sm ring-1 ring-emerald-500/50'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Builder Tracks <span className="px-1.5 py-0.5 rounded bg-slate-950/60 text-[11px] font-mono">{baseTracks.length}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Inline People Kind Switcher (Preserves exact Engineers / Companies / Creators counts) */}
            {tab === 'people' && (
              <div className="flex items-center p-0.5 bg-slate-900 border border-slate-800 rounded-xl gap-0.5 overflow-x-auto no-scrollbar max-w-full">
                {(
                  [
                    { id: 'all', label: 'All', count: allEntities.length },
                    { id: 'engineers', label: 'Engineers', count: engineers.length },
                    { id: 'companies', label: 'Companies', count: companies.length },
                    { id: 'creators', label: 'Creators', count: creators.length },
                  ] as const
                ).map(k => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => { setPeopleKind(k.id); setFilter('All'); }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                      peopleKind === k.id
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {k.label} <span className="text-[10px] font-mono text-slate-400">{k.count}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Search Input with '/' Shortcut & Clear Button */}
            {tab !== 'tracks' && (
              <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  onChange={e => {
                    let next = e.target.value;
                    if (slashFocusAtRef.current && Date.now() - slashFocusAtRef.current < 150 && next.startsWith('/') && search === '') {
                      next = next.slice(1);
                      slashFocusAtRef.current = 0;
                    }
                    setSearch(next);
                  }}
                  placeholder={
                    tab === 'feed'
                      ? 'Search articles, labs, people...'
                      : tab === 'startups'
                      ? 'Search startups, models, stacks...'
                      : 'Search names, handles, bio...'
                  }
                  className="w-full pl-3.5 pr-12 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-white focus:ring-2 focus:ring-neon-blue outline-none"
                />
                {search ? (
                  <button onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded bg-slate-800">
                    ✕
                  </button>
                ) : (
                  <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800/90 border border-slate-700 rounded pointer-events-none">
                    /
                  </kbd>
                )}
              </div>
            )}

            {tab === 'people' && (
              <>
                <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:ring-2 focus:ring-neon-blue outline-none cursor-pointer">
                  <option value="default">Sort: Default</option>
                  <option value="mentions">Most Mentioned in News</option>
                  <option value="az">Name (A–Z)</option>
                  <option value="za">Name (Z–A)</option>
                </select>
                <button
                  onClick={() => setHideFollowed(!hideFollowed)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${hideFollowed ? 'bg-sky-900/40 text-sky-300 border-sky-700' : 'bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white'}`}
                >
                  {hideFollowed ? '✓ Hiding Followed' : 'Hide Followed'}
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyInnerCircle(v => !v)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${onlyInnerCircle ? 'bg-amber-900/50 text-amber-200 border-amber-500/60' : 'bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white'}`}
                  title="Filter to your pinned Inner Circle builders"
                >
                  ★ Inner Circle ({innerCircle.size})
                </button>
                {innerCircle.size > 0 && (
                  <a
                    href={build24hPulseUrl([...innerCircle])}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-amber-600/20 hover:bg-amber-600/35 text-amber-200 border border-amber-500/50 text-xs font-semibold whitespace-nowrap transition-colors"
                    title="Open algorithm-free last-24h chronological X feed for your Inner Circle"
                  >
                    ⚡ 24h Pulse ↗
                  </a>
                )}
                <button onClick={handleSelectAllVisible} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors">
                  ⚡ Select All ({filteredData.length})
                </button>
              </>
            )}

            {tab === 'feed' && (
              <>
                <button
                  onClick={() => setOnlyMyEcosystem(!onlyMyEcosystem)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${onlyMyEcosystem ? 'bg-neon-blue/25 text-neon-blue border-neon-blue/60' : 'bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white'}`}
                >
                  ⚡ My Ecosystem
                </button>
                <button
                  onClick={() => setOnlyWatchlist(!onlyWatchlist)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${onlyWatchlist ? 'bg-fuchsia-900/40 text-fuchsia-300 border-fuchsia-600' : 'bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white'}`}
                >
                  🎯 Watchlist ({watchlistHitCount})
                </button>
                <button
                  onClick={() => setOnlyStackMatches(!onlyStackMatches)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${onlyStackMatches ? 'bg-violet-900/50 text-violet-200 border-violet-500' : 'bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white'}`}
                >
                  ⚡ Stacks ({stackMatchCount})
                </button>
                <button
                  onClick={() => setOnlyBookmarked(!onlyBookmarked)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${onlyBookmarked ? 'bg-amber-900/40 text-amber-300 border-amber-700' : 'bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white'}`}
                >
                  ★ Saved ({bookmarks.size})
                </button>
                <button
                  onClick={() => fetchFeeds(true)}
                  disabled={feedLoading}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
                >
                  {feedLoading ? 'Syncing…' : '↻ Sync'}
                </button>
              </>
            )}

            {/* Grid vs Compact View Toggle */}
            {tab !== 'tracks' && (
              <div className="flex p-0.5 bg-slate-900 border border-slate-700/80 rounded-xl shrink-0">
                <button
                  onClick={() => setViewMode('grid')}
                  title="Cards Grid View"
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${viewMode === 'grid' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  ⊞ Grid
                </button>
                <button
                  onClick={() => setViewMode('compact')}
                  title="High-Density Compact View"
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${viewMode === 'compact' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  ☰ Compact
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 1-Click Interactive Category Pill Strip (For People sub-kinds) */}
        {tab === 'people' && peopleKind !== 'all' && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-fade-right pr-8 pb-2 mb-5">
            {currentFilters.map(opt => {
              const count = filterCounts[opt] || 0;
              if (opt !== 'All' && count === 0) return null;
              const active = filter === opt;
              return (
                <button
                  key={opt}
                  onClick={() => setFilter(opt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    active
                      ? 'bg-neon-blue/20 text-white border-neon-blue shadow-sm'
                      : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {opt}
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${active ? 'bg-neon-blue/30 text-sky-200' : 'bg-slate-950/70 text-slate-400'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Main Content: Wing A (People | Live Feed) OR Wing B (Startups & Stacks | Builder Tracks) */}
        {tab === 'startups' ? (
          <StartupsView
            startups={allStartups}
            search={search}
            viewMode={viewMode}
            studiedStartups={studiedStartups}
            tray={tray}
            onToggleStudied={handleToggleStudied}
            onAddFoundersToTray={handleAddFoundersToTray}
            onSelectStartup={setDetailStartup}
            onClearSearch={() => setSearch('')}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setIsCompareOpen(true)}
            onClearCompare={() => setCompareIds([])}
            onOpenAddStartup={() => setIsAddStartupOpen(true)}
          />
        ) : tab === 'tracks' ? (
          <BuilderTracksView
            tracks={baseTracks}
            startupsById={startupsById}
            search={search}
            viewMode={viewMode}
            completedMilestones={completedMilestones}
            onOpenTrack={setDetailTrack}
            onCopySpec={handleCopyTrackSpec}
            onDownloadSpec={handleDownloadTrackSpec}
            onFilterByTag={tag => setSearch(tag)}
          />
        ) : tab === 'feed' ? (
          <div>
            {/* Daily Radar Strip (Unread Delta + Mark Caught Up) */}
            <div className="mb-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 font-mono text-[11px] font-bold">
                  {unreadCount > 0 ? `${unreadCount} new` : 'All caught up ✓'}
                </span>
                <span className="text-slate-400">
                  {lastCaughtUpAt ? `since ${formatRelativeTime(lastCaughtUpAt)}` : 'Showing all loaded signals'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setOnlyUnread(v => !v)}
                  disabled={!lastCaughtUpAt || unreadCount === 0}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                    onlyUnread
                      ? 'bg-emerald-950/70 text-emerald-200 border-emerald-500/60'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  ✨ Unread ({unreadCount})
                </button>
                <button
                  type="button"
                  onClick={handleMarkCaughtUp}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-900/60 text-slate-200 hover:text-emerald-200 border border-slate-700 text-xs font-semibold transition-colors"
                >
                  ✓ Mark Caught Up
                </button>
              </div>
            </div>

            {/* Keyword Watchlist & GitHub Releases Watcher Bar (Collapsible on Mobile) */}
            <div className="mb-3">
              <button
                onClick={() => setShowWatchlist(!showWatchlist)}
                className="md:hidden mb-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-fuchsia-300 flex items-center gap-2"
              >
                🎯 Watchlist &amp; Repos ({watchlist.length + watchedRepos.length}) <span>{showWatchlist ? '▴' : '▾'}</span>
              </button>
              {showWatchlist && (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-mono uppercase tracking-wider text-fuchsia-400 mr-1">🎯 Watchlist:</span>
                      {watchlist.map(kw => (
                        <span key={kw} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-fuchsia-950/50 text-fuchsia-300 border border-fuchsia-700/50 text-xs">
                          {kw}
                          <button
                            onClick={() => handleRemoveKeyword(kw)}
                            aria-label={`Remove ${kw} keyword`}
                            className="text-fuchsia-300 hover:text-white ml-0.5 px-1"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <form onSubmit={handleAddKeyword} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={newKeyword}
                        onChange={e => setNewKeyword(e.target.value)}
                        placeholder="Add alert keyword..."
                        className="px-2.5 py-1 bg-slate-950 border border-slate-700 rounded-md text-xs text-white outline-none focus:border-fuchsia-500 w-36"
                      />
                      <button type="submit" className="px-2.5 py-1 rounded-md bg-fuchsia-900/40 hover:bg-fuchsia-900/60 text-fuchsia-300 border border-fuchsia-700/60 text-xs font-semibold">
                        + Watch
                      </button>
                    </form>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-mono uppercase tracking-wider text-teal-300 mr-1">📦 Releases:</span>
                      {watchedRepos.map(repo => (
                        <span key={repo} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-950/50 text-teal-200 border border-teal-700/50 text-[11px] font-mono">
                          {repo.split('/')[1] || repo}
                          <button
                            onClick={() => handleRemoveWatchedRepo(repo)}
                            aria-label={`Remove ${repo} release feed`}
                            title={`Stop watching ${repo}`}
                            className="text-teal-300 hover:text-white ml-0.5 px-0.5"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <form onSubmit={handleAddWatchedRepo} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={newRepoInput}
                        onChange={e => setNewRepoInput(e.target.value)}
                        placeholder="owner/repo..."
                        className="px-2.5 py-1 bg-slate-950 border border-slate-700 rounded-md text-xs font-mono text-white outline-none focus:border-teal-500 w-36"
                      />
                      <button type="submit" className="px-2.5 py-1 rounded-md bg-teal-900/40 hover:bg-teal-900/60 text-teal-200 border border-teal-700/60 text-xs font-semibold">
                        + Track
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Portal Filter Chips with Counts */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-fade-right pr-8 pb-1 w-full lg:w-auto">
                {portalSources.map(src => (
                  <button
                    key={src}
                    onClick={() => setPortalFilter(src)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      portalFilter === src
                        ? 'bg-slate-800 text-white border-neon-blue shadow-sm'
                        : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {src}
                    <span className="text-[10px] font-mono text-slate-500">{portalCounts[src] || 0}</span>
                  </button>
                ))}
              </div>
              {feedFetchedAt && (
                <span className="text-xs font-mono text-slate-500">
                  Synced {formatRelativeTime(feedFetchedAt)} · Auto-linked against {allEntities.length} profiles
                </span>
              )}
            </div>

            {feedLoading && filteredFeeds.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-2xl border border-slate-800">
                <p className="text-slate-300 text-sm animate-pulse">Fetching live feeds from 7 intelligence sources…</p>
              </div>
            ) : filteredFeeds.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-2xl border border-slate-800">
                <p className="text-slate-400 text-sm mb-3">No live portal stories match your current filters.</p>
                <button onClick={() => { setPortalFilter('All'); setSearch(''); setOnlyUnread(false); setOnlyMyEcosystem(false); setOnlyWatchlist(false); setOnlyStackMatches(false); setOnlyBookmarked(false); }} className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs text-white border border-slate-700">
                  Reset Feed Filters
                </button>
              </div>
            ) : viewMode === 'compact' ? (
              /* Compact Feed List View */
              <div className="glass-panel rounded-2xl border border-slate-800 divide-y divide-slate-800/70 overflow-hidden">
                {filteredFeeds.map((article: any) => {
                  const isSaved = bookmarks.has(article.id);
                  return (
                    <div key={article.id} className="p-3.5 hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border shrink-0 ${getBadgeColor(article.source)}`}>
                          {article.source}
                        </span>
                        <a href={article.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-white hover:text-neon-blue truncate">
                          {article.title}
                        </a>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {article.matchedKeywords?.map((kw: string) => (
                          <span key={kw} className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-fuchsia-950/60 text-fuchsia-300 border border-fuchsia-600/50">
                            🎯 {kw}
                          </span>
                        ))}
                        {article.matchedStartups?.slice(0, 1).map((st: StartupTeardown) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => openStartupCrossWing(st)}
                            className="px-2 py-0.5 rounded bg-violet-950/70 hover:bg-violet-900/80 text-violet-200 border border-violet-600/50 text-[10px] font-semibold transition-colors"
                            title={`Study ${st.name} stack teardown (${st.cohort})`}
                          >
                            ⚡ Study {st.name}
                          </button>
                        ))}
                        {article.matchedEntities?.slice(0, 2).map((ent: any) => (
                          <button
                            key={ent.xHandle}
                            onClick={() => setDetailItem(ent)}
                            className="px-2 py-0.5 rounded bg-slate-800 text-neon-blue border border-slate-700 text-[11px] hover:border-neon-blue"
                          >
                            {ent.name}
                          </button>
                        ))}
                        {article.matchedEntities?.length > 2 && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800/70 text-slate-400 border border-slate-700/70 text-[10px] font-mono">
                            +{article.matchedEntities.length - 2}
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-slate-400">{formatRelativeTime(article.publishedAt)}</span>
                        <button
                          onClick={() => handleToggleBookmark(article.id)}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark article'}
                          aria-pressed={isSaved}
                          title={isSaved ? 'Remove bookmark' : 'Bookmark article'}
                          className={`text-sm px-1.5 py-0.5 rounded ${isSaved ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'}`}
                        >
                          ★
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Grid Feed View */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredFeeds.map((article: any) => {
                  const isSaved = bookmarks.has(article.id);
                  return (
                    <div key={article.id} className="cyber-card glass-panel rounded-xl p-5 flex flex-col h-full border border-slate-800/80 hover:border-slate-600">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getBadgeColor(article.source)}`}>
                            {article.source}
                          </span>
                          {article.convergedSources?.length >= 2 && (
                            <span
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-950/70 text-orange-300 border border-orange-500/60"
                              title={`Trending across: ${article.convergedSources.join(', ')}`}
                            >
                              🔥 {article.convergedSources.length} sources
                            </span>
                          )}
                          {article.author && (article.source === 'Pioneer Blogs' || article.source === 'GitHub Releases') && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-800 text-indigo-300 border border-slate-700">
                              {article.source === 'GitHub Releases' ? `📦 ${article.author}` : `✍️ ${article.author}`}
                            </span>
                          )}
                          {article.matchedKeywords?.map((kw: string) => (
                            <span key={kw} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-fuchsia-950/60 text-fuchsia-300 border border-fuchsia-600/50">
                              🎯 {kw}
                            </span>
                          ))}
                          {article.matchedStartups?.slice(0, 1).map((st: StartupTeardown) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => openStartupCrossWing(st)}
                              className="px-2 py-0.5 rounded-md bg-violet-950/70 hover:bg-violet-900/80 text-violet-200 border border-violet-600/50 text-[10px] font-semibold transition-colors"
                              title={`Study ${st.name} stack teardown (${st.cohort})`}
                            >
                              ⚡ Study {st.name}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                          {article.points !== undefined && <span className="text-orange-400">▲ {article.points}</span>}
                          <span>{formatRelativeTime(article.publishedAt)}</span>
                          <button
                            onClick={() => handleToggleBookmark(article.id)}
                            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark article'}
                            aria-pressed={isSaved}
                            title={isSaved ? 'Remove bookmark' : 'Bookmark article'}
                            className={`text-sm px-1.5 py-0.5 rounded ${isSaved ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'}`}
                          >
                            ★
                          </button>
                        </div>
                      </div>

                      <a href={article.url} target="_blank" rel="noreferrer" className="font-bold text-base text-white hover:text-neon-blue transition-colors mb-2.5 leading-snug">
                        {article.title}
                      </a>

                      {article.summary && (
                        <p className="text-xs text-slate-400 leading-relaxed mb-4 flex-grow line-clamp-3">
                          {article.summary}
                        </p>
                      )}

                      {article.matchedEntities && article.matchedEntities.length > 0 && (
                        <div className="mb-4 pt-3 border-t border-slate-800/60">
                          <span className="block text-[10px] font-mono uppercase text-slate-500 mb-1.5">Directory Mentions:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {article.matchedEntities.map((ent: any) => (
                              <button
                                key={ent.xHandle}
                                onClick={() => setDetailItem(ent)}
                                className="px-2 py-0.5 rounded bg-slate-800/90 hover:bg-neon-blue/20 text-neon-blue border border-slate-700 hover:border-neon-blue/50 text-[11px] font-medium transition-colors"
                              >
                                {ent.name} ({ent.xHandle})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between items-center mt-auto pt-3 border-t border-slate-800/50 text-xs">
                        <a href={article.url} target="_blank" rel="noreferrer" className="text-slate-300 hover:text-white font-medium flex items-center gap-1">
                          Read on {article.source} ↗
                        </a>
                        {article.matchedEntities?.length > 0 && (
                          <button
                            onClick={() => {
                              article.matchedEntities.forEach((e: any) => {
                                if (!tray.has(e.xHandle)) handleToggleTray(e.xHandle);
                              });
                              showToast('Added mentioned handles to Tray');
                            }}
                            className="text-[11px] text-emerald-400 hover:underline"
                          >
                            + Add Mentioned to Tray
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : filteredData.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl border border-slate-800">
            <p className="text-slate-400 text-sm mb-3">No profiles match your current filters.</p>
            <button onClick={() => { setSearch(''); setFilter('All'); setHideFollowed(false); }} className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs text-white border border-slate-700">
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'compact' ? (
          /* High-Density Compact Directory Table View */
          <div className="glass-panel rounded-2xl border border-slate-800 divide-y divide-slate-800/70 overflow-hidden w-full max-w-full">
            {filteredData.map((item: any) => {
              const isAdded = tray.has(item.xHandle);
              const isFollowed = followed.has(item.xHandle);
              const mCount = mentionsByHandle[item.xHandle]?.length || 0;
              return (
                <div
                  key={item.id || item.xHandle}
                  onClick={() => setDetailItem(item)}
                  className={`px-4 py-3 hover:bg-slate-800/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer w-full min-w-0 ${isAdded ? 'bg-emerald-950/15' : ''}`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-7 h-7 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center text-[11px] font-bold text-slate-300 shrink-0">
                      {getInitials(item.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-sm text-white truncate">{item.name}</span>
                        <span className="text-xs font-mono text-neon-blue shrink-0">{item.xHandle}</span>
                        <span className="text-xs text-slate-400 truncate hidden md:inline min-w-0">· {item.affiliation || item.focus}</span>
                      </div>
                      {item.description && <p className="text-xs text-slate-400 truncate">{item.description}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                    {mCount > 0 && <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neon-blue/15 text-neon-blue border border-neon-blue/30 whitespace-nowrap shrink-0">📡 {mCount}</span>}
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border whitespace-nowrap shrink-0 ${getBadgeColor(item.impactArea || item.tier)}`}>
                      {item.impactArea || item.tier}
                    </span>
                    <a
                      href={`https://x.com/${item.xHandle.replace('@', '')}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={e => e.stopPropagation()}
                      aria-label={`Open ${item.name} on X`}
                      title={`Open ${item.name} on X`}
                      className="px-2 py-1 rounded text-[11px] font-mono bg-slate-800/70 text-slate-400 hover:text-white border border-slate-700/70 whitespace-nowrap shrink-0"
                    >
                      𝕏 ↗
                    </a>
                    <button
                      onClick={e => { e.stopPropagation(); handleToggleFollow(item.xHandle); }}
                      className={`px-2 py-1 rounded text-xs border whitespace-nowrap shrink-0 ${isFollowed ? 'bg-sky-900/40 text-sky-300 border-sky-700' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'}`}
                    >
                      {isFollowed ? '✓ Following' : '+ Follow'}
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); handleToggleTray(item.xHandle); }}
                      className={`px-2.5 py-1 rounded text-xs font-semibold border whitespace-nowrap shrink-0 ${isAdded ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50' : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-neon-blue'}`}
                    >
                      {isAdded ? '✓ In Tray' : '+ Tray'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Standard Cards Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredData.map((item: any) => (
              <Card
                key={item.id || item.xHandle}
                item={item}
                type={item._kind || (peopleKind === 'all' ? 'engineers' : peopleKind)}
                isAdded={tray.has(item.xHandle)}
                isFollowed={followed.has(item.xHandle)}
                hasNote={Boolean(notes[item.xHandle]?.trim())}
                mentionCount={mentionsByHandle[item.xHandle]?.length || 0}
                onToggle={handleToggleTray}
                onToggleFollow={handleToggleFollow}
                onOpenDetail={setDetailItem}
              />
            ))}
          </div>
        )}
      </main>

      {/* Detail, Live Mentions & Notes Modal */}
      {detailItem && (
        <div role="dialog" aria-modal="true" aria-label={`${detailItem.name} details`} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDetailItem(null)}>
          <div ref={modalRef} onKeyDown={handleModalKeyDown} className="glass-panel bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-neon-blue">
                  {getInitials(detailItem.name)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{detailItem.name}</h2>
                  <p className="text-sm font-mono text-slate-400">{detailItem.affiliation || detailItem.focus} · {detailItem.xHandle}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyDeepLink(
                      `${window.location.origin}${window.location.pathname}?tab=people&person=${encodeURIComponent(detailItem.xHandle.replace(/^@/, ''))}`,
                      detailItem.name
                    )
                  }
                  aria-label="Copy profile link"
                  title="Copy shareable link to this profile"
                  className="px-2.5 h-9 inline-flex items-center gap-1 rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors"
                >
                  <CopyIcon className="w-3.5 h-3.5" /> Link
                </button>
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  aria-label="Close modal"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-white text-base transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="mb-4">
              <span className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getBadgeColor(detailItem.impactArea || detailItem.tier)}`}>
                {detailItem.impactArea || detailItem.tier}
              </span>
            </div>
            {detailItem.description && <p className="text-sm text-slate-300 mb-5 leading-relaxed">{detailItem.description}</p>}

            {/* Artifact Canon (Seminal Paper, Flagship Repo, Essential Talk) */}
            {detailCanon && (
              <div className="mb-5">
                <label className="block text-xs font-mono uppercase text-violet-300 mb-2">
                  Artifact Canon
                </label>
                <div className="space-y-2">
                  {detailCanon.seminalPaper && (
                    <a
                      href={detailCanon.seminalPaper.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block p-3 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-violet-500/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase text-sky-400 mb-1">
                        <span className="inline-flex items-center gap-1.5">
                          <PaperIcon className="w-3.5 h-3.5" /> Seminal Paper
                        </span>
                        {detailCanon.seminalPaper.year && <span className="text-slate-400">{detailCanon.seminalPaper.year} ↗</span>}
                      </div>
                      <p className="text-xs font-semibold text-white mb-0.5">{detailCanon.seminalPaper.title}</p>
                      <p className="text-[11px] text-slate-400 leading-snug">{detailCanon.seminalPaper.takeaway}</p>
                    </a>
                  )}
                  {detailCanon.flagshipRepo && (
                    <a
                      href={detailCanon.flagshipRepo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block p-3 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-emerald-500/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase text-emerald-400 mb-1">
                        <span className="inline-flex items-center gap-1.5">
                          <CodeRepoIcon className="w-3.5 h-3.5" /> Flagship Repo
                        </span>
                        <span className="text-slate-400">{detailCanon.flagshipRepo.repoSlug || detailCanon.flagshipRepo.year} ↗</span>
                      </div>
                      <p className="text-xs font-semibold text-white mb-0.5">{detailCanon.flagshipRepo.title}</p>
                      <p className="text-[11px] text-slate-400 leading-snug">{detailCanon.flagshipRepo.takeaway}</p>
                      {detailCanon.flagshipRepo.stackTags && detailCanon.flagshipRepo.stackTags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {detailCanon.flagshipRepo.stackTags.map(tag => (
                            <span key={tag} className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </a>
                  )}
                  {detailCanon.essentialTalk && (
                    <a
                      href={detailCanon.essentialTalk.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block p-3 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-amber-500/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase text-amber-400 mb-1">
                        <span className="inline-flex items-center gap-1.5">
                          <TalkIcon className="w-3.5 h-3.5" /> Essential {detailCanon.essentialTalk.format || 'Talk'}
                        </span>
                        {detailCanon.essentialTalk.year && <span className="text-slate-400">{detailCanon.essentialTalk.year} ↗</span>}
                      </div>
                      <p className="text-xs font-semibold text-white mb-0.5">{detailCanon.essentialTalk.title}</p>
                      <p className="text-[11px] text-slate-400 leading-snug">{detailCanon.essentialTalk.takeaway}</p>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Cross-Wing Bridge: Related Startup Stack Teardowns */}
            {detailRelatedStartups.length > 0 && (
              <div className="mb-5">
                <label className="block text-xs font-mono uppercase text-slate-400 mb-2">
                  Related Startup Stacks
                </label>
                <div className="flex flex-wrap gap-2">
                  {detailRelatedStartups.map(st => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setDetailItem(null);
                        openStartupCrossWing(st);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-500/40 text-xs font-medium transition-colors"
                    >
                      ⚡ Study {st.name} Stack ({st.cohort}) →
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Cross-Wing Bridge: Build With This Stack (Related Builder Tracks) */}
            {(() => {
              const matchedTrackIds = new Set<string>();
              baseTracks.forEach(t => {
                if (t.relatedHandles.includes(detailItem.xHandle)) matchedTrackIds.add(t.id);
              });
              detailRelatedStartups.forEach(st => {
                st.relatedTrackIds.forEach(tid => matchedTrackIds.add(tid));
              });
              const relatedTracks = [...matchedTrackIds].map(id => tracksById[id]).filter(Boolean);
              if (relatedTracks.length === 0) return null;
              return (
                <div className="mb-5">
                  <label className="block text-xs font-mono uppercase text-emerald-400 mb-2">
                    Build With This Stack
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {relatedTracks.map(track => (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          setDetailItem(null);
                          openTrackCrossWing(track);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 text-xs font-medium transition-colors"
                      >
                        🛠 {track.title} ({track.difficulty}) →
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Live Mentions in Portal Feeds */}
            <div className="mb-5">
              <label className="block text-xs font-mono uppercase text-slate-400 mb-2">
                📡 Live Portal Mentions ({detailMentions.length})
              </label>
              {detailMentions.length === 0 ? (
                <p className="text-xs text-slate-400 bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                  No direct mentions in the current cached batch across the 7 live portals.
                </p>
              ) : (
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {detailMentions.map(m => (
                    <a
                      key={m.id}
                      href={m.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-neon-blue/50 transition-colors"
                    >
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mb-1">
                        <span className="text-neon-blue font-semibold">{m.source}</span>
                        <span>{formatRelativeTime(m.publishedAt)}</span>
                      </div>
                      <p className="text-xs text-slate-200 font-medium leading-snug">{m.title}</p>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-5">
              <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                Personal Notes ({diskSyncStatus === 'saved' || diskSyncStatus === 'saving' ? 'Synced to Disk' : 'Saved Locally'})
              </label>
              <textarea
                rows={3}
                value={notes[detailItem.xHandle] || ''}
                onChange={e => setNotes(prev => ({ ...prev, [detailItem.xHandle]: e.target.value }))}
                placeholder="Add notes, key papers, or why you follow them..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-neon-blue"
              />
            </div>

            <div className="flex flex-wrap justify-between items-center gap-2 pt-3 border-t border-slate-800">
              <div className="flex gap-2">
                <a
                  href={`https://x.com/intent/follow?screen_name=${detailItem.xHandle.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  Follow on X ↗
                </a>
                <button
                  onClick={() => handleToggleFollow(detailItem.xHandle)}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs border border-slate-700"
                >
                  {followed.has(detailItem.xHandle) ? '✓ Marked Followed' : 'Mark Followed'}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleInnerCircle(detailItem.xHandle)}
                  className={`px-3 py-2 rounded-lg text-xs border font-semibold transition-colors ${
                    innerCircle.has(detailItem.xHandle)
                      ? 'bg-amber-900/50 text-amber-200 border-amber-500/60'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                >
                  {innerCircle.has(detailItem.xHandle) ? '★ Inner Circle' : '☆ Pin Inner Circle'}
                </button>
              </div>
              <div className="flex gap-2">
                {detailItem.isCustom && (
                  <button onClick={() => handleDeleteCustom(detailItem)} className="px-3 py-2 rounded-lg bg-red-900/40 hover:bg-red-900/60 text-red-300 text-xs border border-red-800">
                    Delete
                  </button>
                )}
                <button onClick={() => handleToggleTray(detailItem.xHandle)} className="px-3 py-2 rounded-lg bg-neon-blue hover:bg-blue-600 text-white text-xs font-semibold">
                  {tray.has(detailItem.xHandle) ? 'Remove from Tray' : '+ Add to Tray'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Profile Modal */}
      {isAddOpen && (
        <div role="dialog" aria-modal="true" aria-label="Add Custom Profile" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsAddOpen(false)}>
          <div ref={modalRef} onKeyDown={handleModalKeyDown} className="max-w-md w-full" onClick={e => e.stopPropagation()}>
          <form onSubmit={handleAddProfile} className="glass-panel bg-slate-900 border border-slate-700 rounded-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">Add Custom Profile</h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Category</label>
              <select
                value={newForm.category}
                onChange={e => {
                  const cat = e.target.value as Exclude<PeopleKind, 'all'>;
                  const defaultTag = cat === 'companies' ? 'Frontier' : cat === 'creators' ? 'Product UI/UX' : 'Architecture';
                  setNewForm({ ...newForm, category: cat, tag: defaultTag });
                }}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white outline-none"
              >
                <option value="engineers">Engineer / Researcher</option>
                <option value="companies">Company / Lab</option>
                <option value="creators">Creator / Designer</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Name *</label>
                <input required value={newForm.name} onChange={e => setNewForm({ ...newForm, name: e.target.value })} placeholder="e.g. Lilian Weng" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white outline-none" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">X Handle *</label>
                <input required value={newForm.xHandle} onChange={e => setNewForm({ ...newForm, xHandle: e.target.value })} placeholder="@lilianweng" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{newForm.category === 'companies' ? 'Key Model / Focus' : 'Affiliation'}</label>
                <input value={newForm.affiliation} onChange={e => setNewForm({ ...newForm, affiliation: e.target.value })} placeholder="e.g. OpenAI" className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white outline-none" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{newForm.category === 'companies' ? 'Tier' : 'Impact Area'}</label>
                <select value={newForm.tag} onChange={e => setNewForm({ ...newForm, tag: e.target.value })} className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white outline-none">
                  {(newForm.category === 'engineers' ? engineerFilters : newForm.category === 'companies' ? companyFilters : creatorFilters)
                    .filter(x => x !== 'All')
                    .map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            </div>
            {newForm.category !== 'companies' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Contribution</label>
                <textarea rows={2} value={newForm.description} onChange={e => setNewForm({ ...newForm, description: e.target.value })} placeholder="1-sentence summary..." className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white outline-none" />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-neon-blue hover:bg-blue-600 text-white text-xs font-semibold">Save Profile</button>
            </div>
          </form>
          </div>
        </div>
      )}

      {/* Cross-Wing Command Palette (Cmd/Ctrl + K) */}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        people={allEntities}
        startups={allStartups}
        tracks={baseTracks}
        onSwitchTab={t => { setSearch(''); setTab(t); }}
        onOpenPerson={openPersonCrossWing}
        onOpenStartup={openStartupCrossWing}
        onOpenTrack={openTrackCrossWing}
        onToggleViewMode={() => setViewMode(v => (v === 'grid' ? 'compact' : 'grid'))}
        onOpenTray={() => setIsTrayOpen(true)}
        onExportBackup={handleExportBackup}
      />

      {/* Startup Stack Teardown Detail Modal (Lazy Loaded) */}
      {detailStartup && (
        <Suspense fallback={null}>
          <StartupModal
            startup={detailStartup}
            modalRef={modalRef}
            onKeyDown={handleModalKeyDown}
            onClose={() => setDetailStartup(null)}
            isStudied={studiedStartups.has(detailStartup.id)}
            onToggleStudied={handleToggleStudied}
            entityByHandle={entityByHandle}
            onOpenPerson={openPersonCrossWing}
            onAddFoundersToTray={handleAddFoundersToTray}
            tray={tray}
            relatedTracks={detailStartup.relatedTrackIds.map(id => tracksById[id]).filter(Boolean)}
            onOpenTrack={openTrackCrossWing}
            onCopyLink={handleCopyDeepLink}
            onDeleteCustom={handleDeleteCustomStartup}
          />
        </Suspense>
      )}

      {/* Ingest Custom Startup Modal (Lazy Loaded) */}
      {isAddStartupOpen && (
        <Suspense fallback={null}>
          <AddStartupModal
            onClose={() => setIsAddStartupOpen(false)}
            onAdd={handleAddCustomStartup}
            onShowToast={showToast}
          />
        </Suspense>
      )}

      {/* Multi-Device GitHub Gist Sync Modal (Lazy Loaded) */}
      {isSyncOpen && (
        <Suspense fallback={null}>
          <GistSyncModal
            onClose={() => setIsSyncOpen(false)}
            getWorkspacePayload={buildWorkspacePayload}
            onRestorePayload={restoreWorkspacePayload}
            onShowToast={showToast}
          />
        </Suspense>
      )}

      {/* Side-by-Side Startup Stack Comparator Modal (Lazy Loaded) */}
      {isCompareOpen && compareIds.length >= 2 && (
        <Suspense fallback={null}>
          <StartupCompareModal
            startups={compareIds.map(id => startupsById[id]).filter(Boolean)}
            onClose={() => setIsCompareOpen(false)}
            onRemove={id => {
              const next = compareIds.filter(x => x !== id);
              setCompareIds(next);
              if (next.length < 2) setIsCompareOpen(false);
            }}
            onShowToast={showToast}
          />
        </Suspense>
      )}

      {/* Builder Track Blueprint Detail Modal (Lazy Loaded) */}
      {detailTrack && (
        <Suspense fallback={null}>
          <TrackDetailModal
            track={detailTrack}
            modalRef={modalRef}
            onKeyDown={handleModalKeyDown}
            onClose={() => setDetailTrack(null)}
            completedMilestones={completedMilestones}
            onToggleMilestone={handleToggleMilestone}
            onSetTrackMilestones={handleSetTrackMilestones}
            onCopySpec={handleCopyTrackSpec}
            onDownloadSpec={handleDownloadTrackSpec}
            startupsById={startupsById}
            onOpenStartup={openStartupCrossWing}
            entityByHandle={entityByHandle}
            onOpenPerson={openPersonCrossWing}
            onAddHandlesToTray={handleAddHandlesToTray}
            tray={tray}
            onFilterByTag={tag => { setTab('tracks'); setSearch(tag); }}
            buildLog={trackBuildLogs[detailTrack.id]}
            onUpdateBuildLog={handleUpdateBuildLog}
            onCopyLink={handleCopyDeepLink}
            onExportBuildLogMarkdown={handleExportBuildLogMarkdown}
          />
        </Suspense>
      )}

      {/* Custom X List Tray (Extracted component with SVG icons, disabled empty buttons & clear copy) */}
      <CustomTray
        tray={tray}
        isTrayOpen={isTrayOpen}
        setIsTrayOpen={setIsTrayOpen}
        savedLists={savedLists}
        listNameInput={listNameInput}
        setListNameInput={setListNameInput}
        entityByHandle={entityByHandle}
        onOpenDetail={setDetailItem}
        onToggleTray={handleToggleTray}
        onSaveNamedList={handleSaveNamedList}
        onLoadNamedList={handleLoadNamedList}
        onDeleteNamedList={handleDeleteNamedList}
        onOpenFollowIntents={openFollowIntents}
        onMarkTrayFollowed={markTrayFollowed}
        onDownloadCSV={downloadCSV}
        onClearTray={() => {
          const snapshot = new Set(tray);
          setTray(new Set());
          setIsTrayOpen(false);
          if (snapshot.size > 0) {
            showToast(`Cleared ${snapshot.size} handles from tray`, {
              label: 'Undo',
              run: () => { setTray(snapshot); setIsTrayOpen(true); },
            });
          }
        }}
        onShowToast={showToast}
      />
    </>
  );
}
