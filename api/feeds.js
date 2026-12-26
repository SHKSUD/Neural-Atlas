const decodeEntities = (str) =>
  str
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&rdquo;|&ldquo;/g, '"')
    .replace(/&ndash;|&mdash;/g, '—');

const stripHtml = (raw) => {
  const unwrapped = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const decodedOnce = decodeEntities(unwrapped);
  const stripped = decodedOnce.replace(/<[^>]*>/g, ' ');
  return decodeEntities(stripped).replace(/\s+/g, ' ').trim();
};

const extractTag = (block, tag) => {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? stripHtml(m[1]) : '';
};

const parseXmlFeed = (xml, source, max = 12, defaultAuthor) => {
  const items = [];
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/(item|entry)>/gi) || [];
  for (const b of blocks.slice(0, max)) {
    const title = extractTag(b, 'title');
    let url = extractTag(b, 'link');
    if (!url) {
      const hrefMatch = b.match(/<link[^>]*href=["']([^"']+)["']/i);
      if (hrefMatch) url = hrefMatch[1];
    }
    const rawDesc =
      extractTag(b, 'description') ||
      extractTag(b, 'summary') ||
      extractTag(b, 'content:encoded') ||
      extractTag(b, 'content');
    const author = defaultAuthor || extractTag(b, 'dc:creator') || extractTag(b, 'name');
    const summaryPrefix = defaultAuthor ? `[${defaultAuthor}] ` : '';
    const summary = summaryPrefix + rawDesc.slice(0, 240) + (rawDesc.length > 240 ? '…' : '');
    const pub =
      extractTag(b, 'pubDate') ||
      extractTag(b, 'published') ||
      extractTag(b, 'updated') ||
      new Date().toISOString();
    if (title && url) {
      items.push({
        id: `${source}-${url}`,
        source,
        title,
        url,
        summary,
        publishedAt:
          new Date(pub).toString() !== 'Invalid Date'
            ? new Date(pub).toISOString()
            : new Date().toISOString(),
        author: author || undefined,
      });
    }
  }
  return items;
};

const fetchWithTimeout = async (url, timeoutMs = 6500) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'NeuralAtlas/1.0 (RSS Reader)' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
};

const FALLBACK_ITEMS = [
  {
    id: 'fb-1',
    source: 'TechCrunch',
    title: 'OpenAI and Anthropic accelerate frontier reasoning models and enterprise agents',
    url: 'https://techcrunch.com/category/artificial-intelligence/',
    summary:
      'Sam Altman, Dario Amodei, and frontier labs expand multimodal reasoning and tool-use capabilities across developer platforms.',
    publishedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
  },
  {
    id: 'fb-2',
    source: 'Hacker News',
    title: 'Show HN: FlashAttention and QLoRA optimizations for local Llama 3 & Mistral inference',
    url: 'https://news.ycombinator.com/',
    summary:
      'Community benchmarks covering Tri Dao FlashAttention kernels, Tim Dettmers quantization, and Andrej Karpathy educational repos.',
    publishedAt: new Date(Date.now() - 7200 * 1000).toISOString(),
    points: 342,
  },
  {
    id: 'fb-3',
    source: 'The Verge',
    title: 'Jony Ive, OpenAI, and Apple push next-generation ambient AI hardware & UI',
    url: 'https://www.theverge.com/ai-artificial-intelligence',
    summary:
      'Inside the race between LoveFrom, Apple Machine Learning, and Meta AI to define post-smartphone hardware interfaces.',
    publishedAt: new Date(Date.now() - 10800 * 1000).toISOString(),
  },
  {
    id: 'fb-4',
    source: 'MIT Tech Review',
    title: 'Mechanistic interpretability and AI alignment: Chris Olah, Yoshua Bengio, and SSI',
    url: 'https://www.technologyreview.com/topic/artificial-intelligence/',
    summary:
      'How researchers at Anthropic, Safe Superintelligence (Ilya Sutskever), and Mila are mapping internal features of foundation models.',
    publishedAt: new Date(Date.now() - 14400 * 1000).toISOString(),
  },
  {
    id: 'fb-5',
    source: 'Hugging Face',
    title: 'FLUX.1 by Black Forest Labs and Robin Rombach tops open-weight diffusion benchmarks',
    url: 'https://huggingface.co/papers',
    summary:
      'Clement Delangue and Hugging Face highlight open-source vision and reasoning checkpoints led by Mistral AI and Meta FAIR.',
    publishedAt: new Date(Date.now() - 18000 * 1000).toISOString(),
  },
  {
    id: 'fb-6',
    source: 'arXiv',
    title: 'Scaling Laws, Chain-of-Thought Reasoning, and Generalist Robotics Foundation Models',
    url: 'https://arxiv.org/list/cs.AI/recent',
    summary:
      'Recent preprints building on work by Jason Wei, Noam Shazeer, Chelsea Finn (Physical Intelligence), and Jim Fan.',
    publishedAt: new Date(Date.now() - 21600 * 1000).toISOString(),
  },
  {
    id: 'fb-7',
    source: 'Pioneer Blogs',
    title: 'Deep Dives on Agentic Tool Use, RLHF Post-Training, and Practical LLM Engineering',
    url: 'https://lilianweng.github.io/',
    summary:
      '[Lilian Weng & Simon Willison] First-person research notes from Lilian Weng, Simon Willison, Jack Clark (Import AI), Sebastian Raschka, and Nathan Lambert.',
    publishedAt: new Date(Date.now() - 5400 * 1000).toISOString(),
    author: 'Lilian Weng',
  },
];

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

const parseReposParam = (req) => {
  try {
    const rawFromQuery = req.query?.repos;
    const raw =
      typeof rawFromQuery === 'string'
        ? rawFromQuery
        : new URL(req.url || '/', 'http://localhost').searchParams.get('repos') || '';
    const cleaned = raw
      .split(',')
      .map((r) => r.trim())
      .filter((r) => /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(r))
      .slice(0, 12);
    return cleaned.length > 0 ? cleaned : DEFAULT_WATCHED_REPOS;
  } catch {
    return DEFAULT_WATCHED_REPOS;
  }
};

const cacheMap = new Map();
const TTL = 15 * 60 * 1000;

export default async function handler(req, res) {
  const forceRefresh = req.query?.refresh === '1' || req.url?.includes('refresh=1');
  const repos = parseReposParam(req);
  const cacheKey = repos.slice().sort().join(',');
  const existing = cacheMap.get(cacheKey);
  if (!forceRefresh && existing && Date.now() - existing.time < TTL) {
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json(existing.data);
  }

  const status = {};
  const tasks = [
    fetchWithTimeout('https://techcrunch.com/category/artificial-intelligence/feed/')
      .then((xml) => parseXmlFeed(xml, 'TechCrunch', 12))
      .catch(() => []),
    fetchWithTimeout('https://www.theverge.com/rss/ai-artificial-intelligence/index.xml')
      .then((xml) => parseXmlFeed(xml, 'The Verge', 12))
      .catch(() => []),
    fetchWithTimeout('https://www.technologyreview.com/topic/artificial-intelligence/feed')
      .then((xml) => parseXmlFeed(xml, 'MIT Tech Review', 10))
      .catch(() => []),
    fetchWithTimeout(
      'https://hn.algolia.com/api/v1/search_by_date?query=AI+OR+LLM+OR+OpenAI+OR+Anthropic+OR+DeepMind&tags=story&numericFilters=points>20&hitsPerPage=15'
    )
      .then((txt) => {
        const json = JSON.parse(txt);
        return (json.hits || []).map((h) => ({
          id: `hn-${h.objectID}`,
          source: 'Hacker News',
          title: h.title || 'HN Discussion',
          url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
          summary: `Hacker News discussion by ${h.author} (${h.num_comments || 0} comments, ${h.points || 0} pts).`,
          publishedAt: h.created_at || new Date().toISOString(),
          author: h.author,
          points: h.points,
        }));
      })
      .catch(() => []),
    fetchWithTimeout('https://huggingface.co/api/daily_papers?limit=12')
      .then((txt) => {
        const arr = JSON.parse(txt);
        return (Array.isArray(arr) ? arr : []).slice(0, 12).map((entry) => {
          const p = entry.paper || entry;
          const id = p.id || entry.title;
          const rawSummary = stripHtml(p.summary || entry.summary || '');
          return {
            id: `hf-${id}`,
            source: 'Hugging Face',
            title: stripHtml(p.title || entry.title || 'HF Paper'),
            url: `https://huggingface.co/papers/${p.id || ''}`,
            summary: rawSummary.slice(0, 260) + (rawSummary.length > 260 ? '…' : ''),
            publishedAt: entry.publishedAt || p.publishedAt || new Date().toISOString(),
            points: p.upvotes || entry.numComments,
          };
        });
      })
      .catch(() => []),
    fetchWithTimeout(
      'https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.CL&sortBy=submittedDate&sortOrder=descending&max_results=12'
    )
      .then((xml) => parseXmlFeed(xml, 'arXiv', 12))
      .catch(() => []),
    Promise.all([
      fetchWithTimeout('https://simonwillison.net/atom/everything/')
        .then((xml) => parseXmlFeed(xml, 'Pioneer Blogs', 4, 'Simon Willison'))
        .catch(() => []),
      fetchWithTimeout('https://lilianweng.github.io/index.xml')
        .then((xml) => parseXmlFeed(xml, 'Pioneer Blogs', 3, 'Lilian Weng'))
        .catch(() => []),
      fetchWithTimeout('https://importai.substack.com/feed')
        .then((xml) => parseXmlFeed(xml, 'Pioneer Blogs', 3, 'Jack Clark'))
        .catch(() => []),
      fetchWithTimeout('https://magazine.sebastianraschka.com/feed')
        .then((xml) => parseXmlFeed(xml, 'Pioneer Blogs', 3, 'Sebastian Raschka'))
        .catch(() => []),
      fetchWithTimeout('https://www.interconnects.ai/feed')
        .then((xml) => parseXmlFeed(xml, 'Pioneer Blogs', 3, 'Nathan Lambert'))
        .catch(() => []),
      fetchWithTimeout('https://openai.com/news/rss.xml')
        .then((xml) => parseXmlFeed(xml, 'Pioneer Blogs', 4, 'OpenAI'))
        .catch(() => []),
    ]).then((groups) => groups.flat()),
    Promise.all(
      repos.map((repo) =>
        fetchWithTimeout(`https://github.com/${repo}/releases.atom`, 5000)
          .then((xml) => parseXmlFeed(xml, 'GitHub Releases', 2, repo))
          .catch(() => [])
      )
    ).then((groups) => groups.flat()),
  ];

  const results = await Promise.all(tasks);
  const names = [
    'TechCrunch',
    'The Verge',
    'MIT Tech Review',
    'Hacker News',
    'Hugging Face',
    'arXiv',
    'Pioneer Blogs',
    'GitHub Releases',
  ];
  let combined = [];
  results.forEach((list, idx) => {
    status[names[idx]] = list.length;
    combined.push(...list);
  });

  if (combined.length === 0) {
    combined = FALLBACK_ITEMS;
  } else {
    for (const fb of FALLBACK_ITEMS) {
      if (!status[fb.source]) {
        combined.push(fb);
        status[fb.source] = 1;
      }
    }
  }

  combined.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const payload = { items: combined, fetchedAt: new Date().toISOString(), status };
  cacheMap.set(cacheKey, { data: payload, time: Date.now() });

  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  return res.status(200).json(payload);
}
