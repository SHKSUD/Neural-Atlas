import { describe, expect, it } from 'vitest';
import {
  build24hPulseUrl,
  deduplicateAndEnrichFeeds,
  matchStartupsForText,
  normalizeStoryKey,
  parseHandlesParam,
} from './atlas';
import { startups } from '../data/startups';
import type { FeedItem } from '../types';

describe('atlas utilities', () => {
  it('normalizes arXiv IDs and strips HN prefixes for convergence dedup', () => {
    expect(
      normalizeStoryKey({
        title: 'Some Paper',
        url: 'https://arxiv.org/abs/2501.12345',
      })
    ).toBe('arxiv:2501.12345');

    expect(
      normalizeStoryKey({
        title: 'Show HN: Browser Use v2 for Web Agents!',
        url: 'https://news.ycombinator.com/item?id=123',
      })
    ).toBe('browser use v2 for web agents');
  });

  it('prevents Continue verb false positives while matching real product tokens', () => {
    const falsePositive = matchStartupsForText(
      'These 10 charts show what will continue to change in AI in 2026',
      startups
    );
    expect(falsePositive.map(s => s.id)).not.toContain('st-continue');

    const realMatch = matchStartupsForText(
      'New release from continue.dev adds MCP context providers',
      startups
    );
    expect(realMatch.map(s => s.id)).toContain('st-continue');
  });

  it('parses and deduplicates ?handles= URL parameters cleanly', () => {
    expect(parseHandlesParam('karpathy, @simonw, KARPATHY,  ')).toEqual([
      '@karpathy',
      '@simonw',
    ]);
    expect(parseHandlesParam(null)).toEqual([]);
  });

  it('builds a valid algorithm-free 24h X Pulse search URL', () => {
    const fixedNow = Date.parse('2026-12-27T12:00:00Z');
    const url = build24hPulseUrl(['@karpathy', 'simonw'], fixedNow);
    expect(url).toContain('https://x.com/search?q=');
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain('(from:karpathy OR from:simonw) since:2026-12-26 -filter:replies');
  });

  it('merges cross-posted arXiv + Hacker News stories into convergedSources', () => {
    const items: FeedItem[] = [
      {
        id: 'arxiv-1',
        source: 'arXiv',
        title: 'FlashAttention-4: Ultra Fast Attention',
        url: 'https://arxiv.org/abs/2612.09999',
        summary: 'Fast kernel for transformers.',
        publishedAt: '2026-12-27T01:00:00Z',
      },
      {
        id: 'hn-1',
        source: 'Hacker News',
        title: 'FlashAttention-4 (2612.09999)',
        url: 'https://arxiv.org/abs/2612.09999',
        summary: 'HN discussion on FlashAttention-4 and agents.',
        publishedAt: '2026-12-27T02:00:00Z',
      },
      {
        id: 'gh-1',
        source: 'GitHub Releases',
        title: 'v0.40.26',
        url: 'https://github.com/ollama/ollama/releases/tag/v0.40.26',
        summary: 'Release notes',
        publishedAt: '2026-12-27T03:00:00Z',
        author: 'ollama/ollama',
      },
    ];

    const { enrichedFeeds } = deduplicateAndEnrichFeeds(
      items,
      [{ name: 'Tri Dao', xHandle: '@tri_dao' }],
      ['agents'],
      startups
    );

    expect(enrichedFeeds).toHaveLength(2);
    const merged = enrichedFeeds.find(f => f.id === 'arxiv-1');
    expect(merged?.convergedSources).toEqual(['arXiv', 'Hacker News']);
    expect(merged?.matchedKeywords).toContain('agents');
  });
});
