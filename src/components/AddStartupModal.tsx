import React, { useState } from 'react';
import type { CohortBadge, StartupCategory, StartupTeardown } from '../types';

interface AddStartupModalProps {
  onClose: () => void;
  onAdd: (startup: StartupTeardown) => void;
  onShowToast: (msg: string) => void;
}

const COHORTS: CohortBadge[] = ['Frontier Seed', 'YC W25', 'YC S24', 'YC S23', 'YC W23', 'YC S22', 'YC W21', 'Peak XV'];
const CATEGORIES: StartupCategory[] = [
  'Coding & SWE Agents',
  'Browser & Computer Use',
  'Voice & Multimodal',
  'Agent Infra & Memory',
  'Inference & Systems',
];

export const AddStartupModal: React.FC<AddStartupModalProps> = ({ onClose, onAdd, onShowToast }) => {
  const [repoInput, setRepoInput] = useState('');
  const [fetching, setFetching] = useState(false);

  const [name, setName] = useState('');
  const [oneLiner, setOneLiner] = useState('');
  const [cohort, setCohort] = useState<CohortBadge>('Frontier Seed');
  const [category, setCategory] = useState<StartupCategory>('Agent Infra & Memory');
  const [problem, setProblem] = useState('');
  const [coreModels, setCoreModels] = useState('Claude / Gemini / Open-Weights');
  const [orchestration, setOrchestration] = useState('');
  const [infra, setInfra] = useState('');
  const [builderTakeaway, setBuilderTakeaway] = useState('');
  const [founderHandles, setFounderHandles] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');

  const handleFetchGitHub = async () => {
    const cleaned = repoInput
      .trim()
      .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/\/+$/, '');
    const parts = cleaned.split('/').filter(Boolean);
    if (parts.length < 2) {
      onShowToast('Enter a GitHub URL or owner/repo (e.g. browser-use/browser-use)');
      return;
    }
    const slug = `${parts[0]}/${parts[1]}`;
    setFetching(true);
    try {
      const res = await fetch(`https://api.github.com/repos/${slug}`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
      const data = await res.json();
      const topics: string[] = Array.isArray(data.topics) ? data.topics : [];
      const stars = typeof data.stargazers_count === 'number' ? ` (${data.stargazers_count.toLocaleString()} ★)` : '';
      setName(data.name || parts[1]);
      setOneLiner(data.description || `Open-source AI project by ${parts[0]}${stars}`);
      setProblem(data.description || `Solves ${parts[1]} developer workflow bottlenecks.`);
      setOrchestration(topics.slice(0, 3).join(', ') || 'Modular SDK / CLI');
      setInfra([data.language, ...topics.slice(3, 5)].filter(Boolean).join(', ') || 'TypeScript / Python');
      setBuilderTakeaway(
        `Inspect ${slug}${stars} architecture and issues for production patterns before building from scratch.`
      );
      setRepoUrl(data.html_url || `https://github.com/${slug}`);
      setSourceUrl(data.homepage || data.html_url || `https://github.com/${slug}`);
      onShowToast(`Loaded metadata from ${slug}${stars}`);
    } catch {
      onShowToast('Could not fetch GitHub repo (check URL or rate limit)');
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !oneLiner.trim()) {
      onShowToast('Name and one-liner are required');
      return;
    }
    const splitCsv = (v: string, fallback: string[]) => {
      const arr = v.split(',').map(s => s.trim()).filter(Boolean);
      return arr.length > 0 ? arr : fallback;
    };
    const handles = founderHandles
      .split(',')
      .map(h => h.trim())
      .filter(Boolean)
      .map(h => (h.startsWith('@') ? h : `@${h}`));

    const entry: StartupTeardown & { isCustom?: boolean } = {
      id: `st-custom-${Date.now()}`,
      name: name.trim(),
      oneLiner: oneLiner.trim(),
      cohort,
      category,
      problem: problem.trim() || oneLiner.trim(),
      stack: {
        coreModels: splitCsv(coreModels, ['Frontier / Local LLMs']),
        orchestration: splitCsv(orchestration, ['Custom Agent Runtime']),
        infra: splitCsv(infra, ['TypeScript / Python']),
      },
      builderTakeaway: builderTakeaway.trim() || 'Custom tracked startup stack.',
      founderHandles: handles,
      relatedTrackIds: ['bt-mcp-agent'],
      matchTokens: [name.trim().toLowerCase()],
      sourceUrl: sourceUrl.trim() || repoUrl.trim() || 'https://github.com',
      repoUrl: repoUrl.trim() || undefined,
      isCustom: true,
    };
    onAdd(entry);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ingest startup from GitHub URL"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        className="glass-panel bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-4 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto overscroll-contain"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-start gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold text-white">+ Add Startup / Ingest from GitHub</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Paste any GitHub repo to auto-fill stack metadata, or enter manually.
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

        {/* GitHub Auto-Ingest Strip */}
        <div className="mb-4 p-3 rounded-xl bg-slate-950/90 border border-violet-700/40 flex gap-2">
          <input
            type="text"
            value={repoInput}
            onChange={e => setRepoInput(e.target.value)}
            placeholder="https://github.com/owner/repo or owner/repo"
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white outline-none focus:border-violet-500"
          />
          <button
            type="button"
            disabled={fetching || !repoInput.trim()}
            onClick={handleFetchGitHub}
            className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shrink-0 disabled:opacity-40"
          >
            {fetching ? 'Fetching…' : '⚡ Auto-Fill'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Startup / Project Name *</label>
              <input
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. PydanticAI"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white outline-none focus:border-neon-blue"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Cohort</label>
                <select
                  value={cohort}
                  onChange={e => setCohort(e.target.value as CohortBadge)}
                  className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                >
                  {COHORTS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as StartupCategory)}
                  className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">One-Liner *</label>
            <input
              required
              value={oneLiner}
              onChange={e => setOneLiner(e.target.value)}
              placeholder="What makes this stack notable?"
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white outline-none focus:border-neon-blue"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-mono uppercase text-sky-400 mb-1">Core Models (CSV)</label>
              <input
                value={coreModels}
                onChange={e => setCoreModels(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-violet-400 mb-1">Orchestration (CSV)</label>
              <input
                value={orchestration}
                onChange={e => setOrchestration(e.target.value)}
                placeholder="MCP, Graph, Eval..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-emerald-400 mb-1">Infra (CSV)</label>
              <input
                value={infra}
                onChange={e => setInfra(e.target.value)}
                placeholder="TypeScript, Postgres..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-amber-300 mb-1">Stealable Builder Takeaway</label>
            <textarea
              rows={2}
              value={builderTakeaway}
              onChange={e => setBuilderTakeaway(e.target.value)}
              placeholder="Key architectural lesson to borrow..."
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Founder X Handles (CSV)</label>
              <input
                value={founderHandles}
                onChange={e => setFounderHandles(e.target.value)}
                placeholder="@handle1, @handle2"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">GitHub / Source URL</label>
              <input
                type="url"
                value={repoUrl || sourceUrl}
                onChange={e => { setRepoUrl(e.target.value); setSourceUrl(e.target.value); }}
                placeholder="https://github.com/..."
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 font-mono text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold">
              Save Startup Stack
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
