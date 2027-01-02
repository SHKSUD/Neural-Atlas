import type { FeedItem, StartupTeardown } from '../types';

export const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const normalizeStoryKey = (item: Pick<FeedItem, 'title' | 'url'>): string => {
  const arxivMatch = `${item.url} ${item.title}`.match(/(\d{4}\.\d{4,5})/);
  if (arxivMatch) return `arxiv:${arxivMatch[1]}`;
  return item.title
    .toLowerCase()
    .replace(/^(show hn|launch hn|ask hn|tell hn):\s*/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .slice(0, 68);
};

export const build24hPulseUrl = (handles: string[], nowMs = Date.now()): string => {
  const since = new Date(nowMs - 86400 * 1000).toISOString().slice(0, 10);
  const query = `(${handles.map(h => `from:${h.replace(/^@/, '')}`).join(' OR ')}) since:${since} -filter:replies`;
  return `https://x.com/search?q=${encodeURIComponent(query)}&f=live`;
};

export const parseHandlesParam = (raw: string | null): string[] => {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const clean = part.trim();
    if (!clean) continue;
    const handle = clean.startsWith('@') ? clean : `@${clean}`;
    const lower = handle.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      out.push(handle);
    }
  }
  return out;
};

export const matchStartupsForText = (
  text: string,
  startups: StartupTeardown[]
): StartupTeardown[] =>
  startups.filter(st => {
    const tokens = st.matchTokens?.length ? st.matchTokens : [st.name];
    return tokens.some(tok => {
      const clean = tok?.trim();
      if (!clean) return false;
      const rx = new RegExp(`(?<![a-z0-9])${escapeRegExp(clean)}(?![a-z0-9])`, 'i');
      return rx.test(text);
    });
  });

export interface EnrichedFeedItem extends FeedItem {
  matchedEntities: any[];
  matchedKeywords: string[];
  matchedStartups: StartupTeardown[];
  convergedSources: string[];
}

export const deduplicateAndEnrichFeeds = (
  feedItems: FeedItem[],
  allEntities: any[],
  watchlist: string[],
  startups: StartupTeardown[]
): { enrichedFeeds: EnrichedFeedItem[]; mentionsByHandle: Record<string, FeedItem[]> } => {
  const byHandle: Record<string, FeedItem[]> = {};
  const commonLastNames = new Set([
    'smith', 'jones', 'brown', 'clark', 'silver', 'chase', 'singer',
    'stein', 'dean', 'wei', 'fan', 'chen', 'gu', 'le', 'ng',
  ]);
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

  const dedupMap = new Map<string, EnrichedFeedItem>();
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
    const matchedStartups = matchStartupsForText(text, startups);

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
};
