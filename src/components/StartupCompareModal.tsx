import React, { useState } from 'react';
import type { StartupTeardown } from '../types';
import { CopyIcon, DownloadIcon } from './Icons';

interface StartupCompareModalProps {
  startups: StartupTeardown[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onShowToast: (msg: string) => void;
}

export const StartupCompareModal: React.FC<StartupCompareModalProps> = ({
  startups,
  onClose,
  onRemove,
  onShowToast,
}) => {
  const [targetLang, setTargetLang] = useState<'TypeScript' | 'Python'>('TypeScript');
  const [modelProvider, setModelProvider] = useState<'Gemini' | 'Claude' | 'OpenAI' | 'Local Ollama'>('Gemini');

  const buildCombinedSpec = () => {
    const names = startups.map(s => s.name).join(' + ');
    const models = Array.from(new Set(startups.flatMap(s => s.stack.coreModels)));
    const orch = Array.from(new Set(startups.flatMap(s => s.stack.orchestration)));
    const infra = Array.from(new Set(startups.flatMap(s => s.stack.infra)));
    const takeaways = startups.map(s => `- **${s.name} (${s.cohort}):** ${s.builderTakeaway}`).join('\n');

    return `# GEMINI.md / CLAUDE.md — Composed Stack Blueprint (${names})

## Project Goal
Synthesize architectural patterns from **${names}** into a production ${targetLang} application powered by **${modelProvider}**.

## Target Runtime & Provider
- **Primary Language:** ${targetLang}
- **Default Model Provider:** ${modelProvider}

## Combined Stack Architecture
### Core Models
${models.map(m => `- ${m}`).join('\n')}

### Orchestration Patterns
${orch.map(o => `- ${o}`).join('\n')}

### Infrastructure Layer
${infra.map(i => `- ${i}`).join('\n')}

## Key Engineering Takeaways to Preserve
${takeaways}

## Verification Checklist
1. Strictly type all tool inputs/outputs and external API boundaries.
2. Add structured telemetry (latency, token usage, failure rate) before scaling features.
3. Include a minimal deterministic eval/regression suite covering the core workflow.
`;
  };

  const handleCopyCombined = async () => {
    try {
      await navigator.clipboard.writeText(buildCombinedSpec());
      onShowToast(`Copied combined GEMINI.md (${startups.length} stacks)`);
    } catch {
      onShowToast('Clipboard copy failed — use Download instead');
    }
  };

  const handleDownloadCombined = (filename: 'GEMINI.md' | 'CLAUDE.md') => {
    const blob = new Blob([buildCombinedSpec()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `composed-${startups.map(s => s.id.replace('st-', '')).join('-')}-${filename}`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast(`Downloaded combined ${filename}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare startup stacks"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        className="glass-panel bg-slate-900 border border-slate-700 rounded-2xl max-w-5xl w-full p-4 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto overscroll-contain"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div>
            <span className="inline-block px-2 py-0.5 rounded bg-violet-950/70 text-violet-300 border border-violet-600/50 text-[10px] font-mono uppercase tracking-wider mb-1">
              Side-by-Side Stack Comparator
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Comparing {startups.map(s => s.name).join(' vs. ')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparator"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Comparison Grid */}
        <div className={`grid grid-cols-1 ${startups.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4 mb-5`}>
          {startups.map(s => (
            <div key={s.id} className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white">{s.name}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-violet-950/60 text-violet-300 border border-violet-700/50">
                      {s.cohort}
                    </span>
                    <span className="text-[10px] text-slate-400">{s.category}</span>
                  </div>
                </div>
                {startups.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onRemove(s.id)}
                    className="text-xs text-slate-400 hover:text-red-400 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800"
                    title={`Remove ${s.name}`}
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="text-xs text-slate-300 border-t border-slate-800/80 pt-2.5">
                <span className="block text-[10px] font-mono uppercase text-slate-500 mb-1">Core Bottleneck</span>
                {s.problem}
              </div>

              <div className="space-y-2 border-t border-slate-800/80 pt-2.5 text-xs">
                <div>
                  <span className="block text-[10px] font-mono uppercase text-sky-400 mb-1">Core Models</span>
                  <ul className="space-y-0.5 text-slate-200">
                    {s.stack.coreModels.map(m => <li key={m}>• {m}</li>)}
                  </ul>
                </div>
                <div>
                  <span className="block text-[10px] font-mono uppercase text-violet-400 mb-1">Orchestration</span>
                  <ul className="space-y-0.5 text-slate-200">
                    {s.stack.orchestration.map(o => <li key={o}>• {o}</li>)}
                  </ul>
                </div>
                <div>
                  <span className="block text-[10px] font-mono uppercase text-emerald-400 mb-1">Infrastructure</span>
                  <ul className="space-y-0.5 text-slate-200">
                    {s.stack.infra.map(i => <li key={i}>• {i}</li>)}
                  </ul>
                </div>
              </div>

              <div className="mt-auto p-2.5 rounded-lg bg-amber-950/25 border border-amber-700/40 text-xs text-amber-100/90">
                <span className="block text-[10px] font-mono uppercase text-amber-300 mb-0.5">Takeaway</span>
                {s.builderTakeaway}
              </div>
            </div>
          ))}
        </div>

        {/* Composable Spec Generator Bar */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-emerald-700/40 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="block text-xs font-semibold text-emerald-300">
              Synthesize Combined Starter Spec
            </span>
            <p className="text-[11px] text-slate-400">
              Merge these {startups.length} stacks into a tailored GEMINI.md / CLAUDE.md blueprint.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={targetLang}
              onChange={e => setTargetLang(e.target.value as 'TypeScript' | 'Python')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
            >
              <option value="TypeScript">TypeScript</option>
              <option value="Python">Python</option>
            </select>
            <select
              value={modelProvider}
              onChange={e => setModelProvider(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
            >
              <option value="Gemini">Gemini</option>
              <option value="Claude">Claude</option>
              <option value="OpenAI">OpenAI</option>
              <option value="Local Ollama">Local Ollama</option>
            </select>
            <button
              type="button"
              onClick={handleCopyCombined}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <CopyIcon className="w-3.5 h-3.5" /> Copy Spec
            </button>
            <button
              type="button"
              onClick={() => handleDownloadCombined('GEMINI.md')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs inline-flex items-center gap-1"
            >
              <DownloadIcon className="w-3.5 h-3.5" /> GEMINI.md
            </button>
            <button
              type="button"
              onClick={() => handleDownloadCombined('CLAUDE.md')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs inline-flex items-center gap-1"
            >
              <DownloadIcon className="w-3.5 h-3.5" /> CLAUDE.md
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
