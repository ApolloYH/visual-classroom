export interface FeedSource {
  id: string;
  name: string;
  tier: "T1" | "T2";
  url: string;
  tags: string[];
}

export interface RawArticle {
  sourceId: string;
  sourceName: string;
  tier: "T1" | "T2";
  channel: "rss" | "github" | "hf_model" | "hf_paper" | "hn";
  title: string;
  url: string;
  snippet: string;
  publishedMs: number;
  publishedIso: string;
  scoreBoost?: number;
}

export interface DailyItemRow {
  id: string;
  edition_date: string;
  rank: number;
  title: string;
  orig_title: string;
  url: string;
  source_name: string;
  tier: string;
  category: string;
  summary: string;
  published_at: string;
}

export interface DailyEditionRow {
  date: string;
  headline: string;
  overview: string;
  model: string;
  source_count: number;
  item_count: number;
  generated_at: string;
}

// 18 public RSS/Atom sources (10 T1 official/research + 8 T2 tech media/independent)
export const AI_SOURCES: FeedSource[] = [
  { id: "rss-openai-news", name: "OpenAI News", tier: "T1", url: "https://openai.com/news/rss.xml", tags: ["官方"] },
  { id: "rss-google-deepmind", name: "Google DeepMind", tier: "T1", url: "https://deepmind.google/blog/rss.xml", tags: ["官方"] },
  { id: "rss-google-research", name: "Google Research", tier: "T1", url: "https://research.google/blog/rss/", tags: ["官方", "研究"] },
  { id: "rss-hugging-face", name: "Hugging Face Blog", tier: "T1", url: "https://huggingface.co/blog/feed.xml", tags: ["官方", "开源"] },
  { id: "rss-microsoft-research", name: "Microsoft Research", tier: "T1", url: "https://www.microsoft.com/en-us/research/feed/", tags: ["官方", "研究"] },
  { id: "rss-nvidia-blog", name: "NVIDIA Blog", tier: "T1", url: "https://blogs.nvidia.com/feed/", tags: ["官方"] },
  { id: "rss-aws-ml", name: "AWS Machine Learning", tier: "T1", url: "https://aws.amazon.com/blogs/machine-learning/feed/", tags: ["官方", "工程"] },
  { id: "rss-github-ai", name: "GitHub AI Blog", tier: "T1", url: "https://github.blog/ai-and-ml/feed/", tags: ["官方"] },
  { id: "rss-mistral", name: "Mistral AI", tier: "T1", url: "https://mistral.ai/news/rss", tags: ["官方"] },
  { id: "rss-bair", name: "Berkeley AI Research", tier: "T1", url: "https://bair.berkeley.edu/blog/feed.xml", tags: ["研究"] },
  { id: "rss-the-verge-ai", name: "The Verge AI", tier: "T2", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", tags: ["媒体"] },
  { id: "rss-techcrunch-ai", name: "TechCrunch AI", tier: "T2", url: "https://techcrunch.com/category/artificial-intelligence/feed/", tags: ["媒体"] },
  { id: "rss-ars-technica-ai", name: "Ars Technica AI", tier: "T2", url: "https://arstechnica.com/ai/feed/", tags: ["媒体"] },
  { id: "rss-mit-tech-review-ai", name: "MIT Tech Review", tier: "T2", url: "https://www.technologyreview.com/topic/artificial-intelligence/feed", tags: ["媒体"] },
  { id: "rss-the-decoder", name: "The Decoder", tier: "T2", url: "https://the-decoder.com/feed/", tags: ["媒体"] },
  { id: "rss-simon-willison", name: "Simon Willison", tier: "T2", url: "https://simonwillison.net/atom/everything/", tags: ["个人"] },
  { id: "rss-import-ai", name: "Import AI", tier: "T2", url: "https://importai.substack.com/feed", tags: ["周刊"] },
  { id: "rss-latent-space", name: "Latent Space", tier: "T2", url: "https://www.latent.space/feed", tags: ["个人"] },
];

const ALLOWED_DAILY_CATS = new Set(["模型发布", "开源项目", "前沿论文", "工程实践", "行业动态"]);
const WORKERS_AI_MODELS = [
  "@cf/qwen/qwen3.8-27b",
  "@cf/zai-org/glm-4.7-flash",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
] as const;

const HN_AI_RE =
  /\b(ai|llm|gpt|claude|openai|anthropic|deepseek|qwen|gemini|llama|mistral|nvidia|cuda|agent|mcp|rag|vllm|diffusion|transformer|model|neural|ml|inference|token|benchmark|hugging\s*face|copilot|cursor|robotics|world\s*model)\b/i;

export function beijingDateKey(now = new Date()): string {
  const cst = new Date(now.getTime() + 8 * 3600 * 1000);
  return cst.toISOString().slice(0, 10);
}

function fmtCompact(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "0";
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

function decodeEntities(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n) || 32))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16) || 32));
}

function stripHtml(s: string): string {
  return decodeEntities(s)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tagText(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  return m ? m[1].trim() : "";
}

function extractLink(block: string): string {
  const alt =
    block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i) ||
    block.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["'][^>]*\/?>/i);
  if (alt?.[1]) return decodeEntities(alt[1]).trim();
  const href = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (href?.[1]) return decodeEntities(href[1]).trim();
  const textLink = tagText(block, "link");
  if (textLink) return stripHtml(textLink);
  const guid = tagText(block, "guid");
  return /^https?:\/\//.test(stripHtml(guid)) ? stripHtml(guid) : "";
}

function parseDateMs(raw: string): number {
  if (!raw) return 0;
  const ms = Date.parse(stripHtml(raw));
  return Number.isFinite(ms) ? ms : 0;
}

export function parseFeedXml(xml: string, source: FeedSource): RawArticle[] {
  const out: RawArticle[] = [];
  const isAtom = /<feed[\s>]/i.test(xml) && /<entry[\s>]/i.test(xml);
  const blocks = xml.match(isAtom ? /<entry\b[\s\S]*?<\/entry>/gi : /<item\b[\s\S]*?<\/item>/gi) || [];

  for (const block of blocks.slice(0, 8)) {
    const title = stripHtml(tagText(block, "title")).slice(0, 180);
    const url = extractLink(block);
    if (!title || !url || !/^https?:\/\//.test(url)) continue;

    const rawDate =
      tagText(block, "pubDate") || tagText(block, "published") || tagText(block, "updated") || tagText(block, "dc:date");
    const publishedMs = parseDateMs(rawDate);
    const rawDesc =
      tagText(block, "description") ||
      tagText(block, "summary") ||
      tagText(block, "content:encoded") ||
      tagText(block, "content");
    const snippet = stripHtml(rawDesc).slice(0, 220);

    out.push({
      sourceId: source.id,
      sourceName: source.name,
      tier: source.tier,
      channel: "rss",
      title,
      url,
      snippet,
      publishedMs,
      publishedIso: publishedMs ? new Date(publishedMs).toISOString() : "",
    });
  }
  return out;
}

async function fetchSingleFeed(source: FeedSource): Promise<RawArticle[]> {
  const res = await fetch(source.url, {
    headers: {
      "user-agent": "VisioLab-Daily/1.0 (+https://learn.yh521.top)",
      accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
    },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  return parseFeedXml(xml, source);
}

async function fetchGitHubAiRepos(): Promise<RawArticle[]> {
  const since = new Date(Date.now() - 21 * 86400000).toISOString().slice(0, 10);
  const url = `https://api.github.com/search/repositories?q=(ai+OR+llm+OR+agent+OR+mcp+OR+rag)+created:>=${since}&sort=stars&order=desc&per_page=15`;
  const res = await fetch(url, {
    headers: {
      "user-agent": "VisioLab-Daily/1.0 (+https://learn.yh521.top)",
      accept: "application/vnd.github+json",
    },
    signal: AbortSignal.timeout(5500),
  });
  if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
  const data = (await res.json()) as {
    items?: Array<{
      full_name?: string;
      html_url?: string;
      description?: string | null;
      stargazers_count?: number;
      language?: string | null;
      topics?: string[];
      created_at?: string;
      pushed_at?: string;
    }>;
  };
  const out: RawArticle[] = [];
  for (const r of data.items || []) {
    if (!r.full_name || !r.html_url) continue;
    const stars = Number(r.stargazers_count || 0);
    if (stars < 80) continue;
    const lang = r.language ? `[${r.language}] ` : "";
    const desc = (r.description || "").trim();
    const publishedIso = r.pushed_at || r.created_at || new Date().toISOString();
    out.push({
      sourceId: "github-ai-trending",
      sourceName: `GitHub · ★${fmtCompact(stars)}`,
      tier: "T1",
      channel: "github",
      title: r.full_name,
      url: r.html_url,
      snippet: `${lang}${desc}`.slice(0, 220),
      publishedMs: parseDateMs(publishedIso),
      publishedIso,
      scoreBoost: Math.min(40, Math.log10(stars + 1) * 10),
    });
  }
  return out;
}

async function fetchHfTrendingModels(): Promise<RawArticle[]> {
  const res = await fetch("https://huggingface.co/api/models?sort=trendingScore&direction=-1&limit=10", {
    headers: { "user-agent": "VisioLab-Daily/1.0 (+https://learn.yh521.top)" },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`HF Models HTTP ${res.status}`);
  const list = (await res.json()) as Array<{
    id?: string;
    likes?: number;
    downloads?: number;
    pipeline_tag?: string;
    lastModified?: string;
    tags?: string[];
  }>;
  if (!Array.isArray(list)) return [];
  return list
    .filter((m) => m.id)
    .slice(0, 8)
    .map((m) => {
      const likes = Number(m.likes || 0);
      const downloads = Number(m.downloads || 0);
      const task = m.pipeline_tag || "multimodal / llm";
      const iso = m.lastModified || new Date().toISOString();
      return {
        sourceId: "hf-trending-models",
        sourceName: `Hugging Face · ♥${fmtCompact(likes)}`,
        tier: "T1" as const,
        channel: "hf_model" as const,
        title: m.id!,
        url: `https://huggingface.co/${m.id}`,
        snippet: `Trending open model (${task}), ${likes} likes, ${fmtCompact(downloads)} downloads on Hugging Face.`,
        publishedMs: parseDateMs(iso),
        publishedIso: iso,
        scoreBoost: 24,
      };
    });
}

async function fetchHfDailyPapers(): Promise<RawArticle[]> {
  const res = await fetch("https://huggingface.co/api/daily_papers?limit=12", {
    headers: { "user-agent": "VisioLab-Daily/1.0 (+https://learn.yh521.top)" },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`HF Papers HTTP ${res.status}`);
  const list = (await res.json()) as Array<{
    publishedAt?: string;
    title?: string;
    summary?: string;
    paper?: {
      id?: string;
      title?: string;
      summary?: string;
      upvotes?: number;
      publishedAt?: string;
      githubRepo?: string;
    };
  }>;
  if (!Array.isArray(list)) return [];
  const out: RawArticle[] = [];
  for (const entry of list) {
    const p = entry.paper;
    const id = p?.id;
    const title = (p?.title || entry.title || "").replace(/\s+/g, " ").trim();
    if (!id || !title) continue;
    const upvotes = Number(p?.upvotes || 0);
    const summary = (p?.summary || entry.summary || "").replace(/\s+/g, " ").trim();
    const ghNote = p?.githubRepo ? ` (Code: ${p.githubRepo})` : "";
    const iso = p?.publishedAt || entry.publishedAt || new Date().toISOString();
    out.push({
      sourceId: "hf-daily-papers",
      sourceName: upvotes > 0 ? `HF 论文 · ▲${upvotes}` : "HF Daily Papers",
      tier: "T1",
      channel: "hf_paper",
      title: title.slice(0, 180),
      url: `https://huggingface.co/papers/${id}`,
      snippet: `${summary.slice(0, 180)}${ghNote}`,
      publishedMs: parseDateMs(iso),
      publishedIso: iso,
      scoreBoost: Math.min(25, upvotes),
    });
  }
  return out;
}

async function fetchHnAiStories(): Promise<RawArticle[]> {
  const cutoff = Math.floor(Date.now() / 1000 - 4 * 86400);
  const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points>80,created_at_i>${cutoff}&hitsPerPage=60`;
  const res = await fetch(url, {
    headers: { "user-agent": "VisioLab-Daily/1.0 (+https://learn.yh521.top)" },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`HN HTTP ${res.status}`);
  const data = (await res.json()) as {
    hits?: Array<{
      objectID?: string;
      title?: string;
      url?: string | null;
      points?: number;
      num_comments?: number;
      created_at?: string;
    }>;
  };
  return (data.hits || [])
    .filter((h) => h.title && HN_AI_RE.test(h.title))
    .sort((a, b) => Number(b.points || 0) - Number(a.points || 0))
    .slice(0, 10)
    .map((h) => {
      const pts = Number(h.points || 0);
      const comments = Number(h.num_comments || 0);
      const link = h.url && /^https?:\/\//.test(h.url) ? h.url : `https://news.ycombinator.com/item?id=${h.objectID}`;
      const iso = h.created_at || new Date().toISOString();
      return {
        sourceId: "hacker-news-ai",
        sourceName: `Hacker News · ${pts} pts`,
        tier: "T2" as const,
        channel: "hn" as const,
        title: h.title!.slice(0, 180),
        url: link,
        snippet: `Hacker News hot discussion (${pts} points, ${comments} comments).`,
        publishedMs: parseDateMs(iso),
        publishedIso: iso,
        scoreBoost: Math.min(28, pts / 50),
      };
    });
}

function dedupeArticles(list: RawArticle[]): RawArticle[] {
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const out: RawArticle[] = [];
  for (const art of list) {
    const normUrl = art.url.replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase();
    const normTitle = art.title.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "");
    if (seenUrls.has(normUrl) || (normTitle && seenTitles.has(normTitle))) continue;
    seenUrls.add(normUrl);
    if (normTitle) seenTitles.add(normTitle);
    out.push(art);
  }
  return out;
}

export async function collectCandidates(): Promise<{
  newsCandidates: RawArticle[];
  openCandidates: RawArticle[];
  activeSources: number;
}> {
  const [rssSettled, ghRes, hfModelRes, hfPaperRes, hnRes] = await Promise.all([
    Promise.allSettled(AI_SOURCES.map(fetchSingleFeed)),
    fetchGitHubAiRepos().catch(() => [] as RawArticle[]),
    fetchHfTrendingModels().catch(() => [] as RawArticle[]),
    fetchHfDailyPapers().catch(() => [] as RawArticle[]),
    fetchHnAiStories().catch(() => [] as RawArticle[]),
  ]);

  const now = Date.now();
  const maxAgeMs = 14 * 24 * 3600 * 1000;
  const perSource = new Map<string, number>();
  const rssPool: RawArticle[] = [];
  let activeSources = 0;

  for (const r of rssSettled) {
    if (r.status !== "fulfilled" || r.value.length === 0) continue;
    activeSources++;
    for (const art of r.value) {
      if (art.publishedMs && now - art.publishedMs > maxAgeMs) continue;
      const cnt = perSource.get(art.sourceId) || 0;
      if (cnt >= 3) continue;
      perSource.set(art.sourceId, cnt + 1);
      rssPool.push(art);
    }
  }
  if (ghRes.length > 0) activeSources++;
  if (hfModelRes.length > 0) activeSources++;
  if (hfPaperRes.length > 0) activeSources++;
  if (hnRes.length > 0) activeSources++;

  // Batch 1: Official RSS + HF Trending Models + Hacker News AI Discussions
  const newsRaw = dedupeArticles([...hfModelRes.slice(0, 6), ...rssPool, ...hnRes.slice(0, 8)]);
  newsRaw.sort((a, b) => {
    const score = (x: RawArticle) => {
      const ageHours = x.publishedMs ? Math.max(0, (now - x.publishedMs) / 3600000) : 96;
      const tierBonus = x.tier === "T1" ? 18 : 4;
      return tierBonus + (x.scoreBoost || 0) - ageHours * 0.4;
    };
    return score(b) - score(a);
  });

  // Batch 2: GitHub Hot AI Open-Source Repos + Hugging Face Daily Papers
  const openRaw = dedupeArticles([...ghRes.slice(0, 14), ...hfPaperRes.slice(0, 10)]);

  return {
    newsCandidates: newsRaw.slice(0, 24),
    openCandidates: openRaw.slice(0, 22),
    activeSources,
  };
}

interface AiBatchPayload {
  headline?: string;
  overview?: string[];
  items: Array<{
    id: string;
    title_zh: string;
    category: string;
    summary_zh: string;
  }>;
}

function extractAiText(result: unknown): string {
  if (!result) return "";
  if (typeof result === "string") return result;
  const obj = result as Record<string, unknown>;
  if (typeof obj.response === "string") return obj.response;
  if (obj.response && typeof obj.response === "object") return JSON.stringify(obj.response);
  if (Array.isArray(obj.choices) && obj.choices[0]) {
    const msg = (obj.choices[0] as Record<string, unknown>).message as Record<string, unknown> | undefined;
    if (typeof msg?.content === "string") return msg.content;
  }
  return JSON.stringify(result);
}

function parseAiJson(rawText: string): AiBatchPayload | null {
  const cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```json\s*/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Partial<AiBatchPayload>;
    if (!Array.isArray(parsed.items) || parsed.items.length === 0) return null;
    return {
      headline: typeof parsed.headline === "string" ? parsed.headline.trim() : undefined,
      overview: Array.isArray(parsed.overview)
        ? parsed.overview.map((x) => String(x).trim()).filter(Boolean).slice(0, 4)
        : undefined,
      items: parsed.items,
    };
  } catch {
    return null;
  }
}

async function runWorkersAiJson(
  ai: Ai | undefined,
  systemPrompt: string,
  userPrompt: string,
  minItems: number
): Promise<{ payload: AiBatchPayload | null; model: string }> {
  if (!ai) return { payload: null, model: "rss-fallback" };

  for (const model of WORKERS_AI_MODELS) {
    try {
      const body: Record<string, unknown> = {
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.2,
        max_tokens: 2800,
      };
      if (model.includes("qwen3") || model.includes("glm-4")) {
        body.chat_template_kwargs = { enable_thinking: false };
      }
      const res = await (ai as unknown as { run: (m: string, input: unknown) => Promise<unknown> }).run(model, body);
      const text = extractAiText(res);
      const parsed = parseAiJson(text);
      if (parsed && parsed.items.length >= minItems) {
        return { payload: parsed, model };
      }
    } catch (err) {
      console.error(JSON.stringify({ level: "warn", stage: "workers_ai", model, err: String(err) }));
    }
  }
  return { payload: null, model: "rss-fallback" };
}

function buildBatchList(candidates: RawArticle[], prefix: string): string {
  return candidates
    .map(
      (c, i) =>
        `[${prefix}${i + 1}] (${c.sourceName}) ${c.title}${c.snippet ? ` — ${c.snippet.slice(0, 140)}` : ""}`
    )
    .join("\n");
}

async function summarizeNewsBatch(
  ai: Ai | undefined,
  candidates: RawArticle[],
  dateKey: string
): Promise<{ payload: AiBatchPayload; model: string }> {
  if (candidates.length === 0) {
    return { payload: { headline: `${dateKey} AI 前沿日报`, overview: [], items: [] }, model: "rss-fallback" };
  }

  const systemPrompt = `你是「视界课 · VisioLab」的资深 AI 技术主编。读者是关注大模型、开源生态与 AI 工程的开发者和学习者。
请从候选列表中精选 12~14 条最具技术含金量或行业影响力的动态（覆盖重磅开源/闭源模型发布、官方工程博客与社区高赞讨论，剔除水文）。
严格要求：
1. 每条 "id" 必须严格照抄方括号里的原编号（如 "A1"、"A2"），绝对不能改号或错位。
2. "headline" 必须是 24 字以内具体、有信息量的今日总标题，点出 1~2 个核心模型或事件，禁止空泛词。
3. "overview" 写 3 条具体看点（每条 25~45 字），明确写出具体模型名、项目名或技术突破。
4. 只输出合法 JSON，不要任何 Markdown 代码块或额外解释：
{
  "headline": "具体今日总标题",
  "overview": ["看点1", "看点2", "看点3"],
  "items": [
    {
      "id": "A1",
      "title_zh": "精炼中文标题（保留专有名词如 OpenAI/Qwen/DeepSeek/NVIDIA/vLLM，28字内）",
      "category": "从以下四选一：模型发布 / 工程实践 / 开源项目 / 行业动态",
      "summary_zh": "65~95字专业中文导读，说清发布了什么、核心技术亮点与实践价值"
    }
  ]
}`;

  const userPrompt = `今天是 ${dateKey}。以下是官方博客、Hugging Face 热门模型与 Hacker News AI 热议候选（A1~A${candidates.length}）：\n\n${buildBatchList(candidates, "A")}\n\n请按重要性排序精选 12~14 条并输出 JSON。`;

  const { payload, model } = await runWorkersAiJson(ai, systemPrompt, userPrompt, 4);
  if (payload) return { payload, model };

  return {
    model: "rss-fallback",
    payload: {
      headline: `${dateKey} AI 前沿精选`,
      overview: ["汇总今日大模型发布、前沿研究与工程实践核心进展。"],
      items: candidates.slice(0, 12).map((c, i) => ({
        id: `A${i + 1}`,
        title_zh: c.title,
        category: c.channel === "hf_model" ? "模型发布" : c.channel === "hn" ? "工程实践" : "行业动态",
        summary_zh: c.snippet || `来自 ${c.sourceName} 的前沿动态，点击原文查看详情。`,
      })),
    },
  };
}

async function summarizeOpenResearchBatch(
  ai: Ai | undefined,
  candidates: RawArticle[],
  dateKey: string
): Promise<{ payload: AiBatchPayload; model: string }> {
  if (candidates.length === 0) {
    return { payload: { items: [] }, model: "rss-fallback" };
  }

  const systemPrompt = `你是「视界课 · VisioLab」的开源生态与论文主编。
请从候选列表中精选 11~13 条最值得关注的内容：其中 7~8 条 GitHub 热门 AI 开源项目（category 填 "开源项目"）+ 4~5 条 Hugging Face 每日热门论文（category 填 "前沿论文"）。
严格要求：
1. 每条 "id" 必须严格照抄方括号里的原编号（如 "B1"、"B2"），绝对不能改号或错位。
2. 开源项目标题保留仓库名或核心项目名，导读讲清楚它解决什么痛点、技术架构/语言亮点与适用场景。
3. 论文标题翻译准确、保留模型/方法英文缩写，导读讲清核心创新点与实验亮点。
4. 只输出合法 JSON，不要任何 Markdown 代码块或额外解释：
{
  "items": [
    {
      "id": "B1",
      "title_zh": "精炼中文标题（保留仓库名或论文缩写，30字内）",
      "category": "二选一：开源项目 / 前沿论文",
      "summary_zh": "65~95字专业中文导读"
    }
  ]
}`;

  const userPrompt = `今天是 ${dateKey}。以下是 GitHub 热门 AI 开源项目与 Hugging Face 每日论文候选（B1~B${candidates.length}）：\n\n${buildBatchList(candidates, "B")}\n\n请精选 11~13 条输出 JSON。`;

  const { payload, model } = await runWorkersAiJson(ai, systemPrompt, userPrompt, 4);
  if (payload) return { payload, model };

  return {
    model: "rss-fallback",
    payload: {
      items: candidates.slice(0, 12).map((c, i) => ({
        id: `B${i + 1}`,
        title_zh: c.title,
        category: c.channel === "github" ? "开源项目" : "前沿论文",
        summary_zh: c.snippet || `来自 ${c.sourceName} 的精选项目/论文，点击原文查看详情。`,
      })),
    },
  };
}

function mapBatchItems(
  rawItems: AiBatchPayload["items"],
  candidates: RawArticle[],
  prefix: string,
  defaultCatFn: (c: RawArticle) => string
): Array<Omit<DailyItemRow, "id" | "edition_date" | "rank">> {
  const byId = new Map<string, RawArticle>();
  candidates.forEach((c, i) => byId.set(`${prefix}${i + 1}`, c));
  const used = new Set<string>();
  const out: Array<Omit<DailyItemRow, "id" | "edition_date" | "rank">> = [];

  for (const raw of rawItems) {
    const key = String(raw.id || "").trim().toUpperCase();
    const src = byId.get(key);
    if (!src || used.has(key)) continue;
    used.add(key);
    const cat = ALLOWED_DAILY_CATS.has(raw.category) ? raw.category : defaultCatFn(src);
    out.push({
      title: String(raw.title_zh || src.title).trim().slice(0, 120),
      orig_title: src.title,
      url: src.url,
      source_name: src.sourceName,
      tier: src.tier,
      category: cat,
      summary: String(raw.summary_zh || src.snippet || "").trim().slice(0, 320),
      published_at: src.publishedIso,
    });
  }
  return out;
}

export async function generateDailyEdition(
  db: D1Database,
  ai: Ai | undefined,
  options: { dateKey?: string; force?: boolean } = {}
): Promise<{ edition: DailyEditionRow; items: DailyItemRow[]; skipped?: boolean }> {
  const dateKey = options.dateKey || beijingDateKey();

  if (!options.force) {
    const existing = (await db
      .prepare(`SELECT * FROM daily_editions WHERE date = ?`)
      .bind(dateKey)
      .first()) as DailyEditionRow | null;
    if (existing) {
      const ageMs = Date.now() - Date.parse(existing.generated_at + "Z");
      if (Number.isFinite(ageMs) && ageMs < 6 * 3600 * 1000 && existing.item_count >= 4) {
        const itemsRes = await db
          .prepare(`SELECT * FROM daily_items WHERE edition_date = ? ORDER BY rank ASC`)
          .bind(dateKey)
          .all();
        return { edition: existing, items: (itemsRes.results || []) as unknown as DailyItemRow[], skipped: true };
      }
    }
  }

  const { newsCandidates, openCandidates, activeSources } = await collectCandidates();
  if (newsCandidates.length === 0 && openCandidates.length === 0) {
    throw new Error("未能从上游信源拉取到文章，请稍后重试");
  }

  // Run both Qwen 3.8 batches in parallel so total latency stays ~20-25s for 24-26 items
  const [newsRes, openRes] = await Promise.all([
    summarizeNewsBatch(ai, newsCandidates, dateKey),
    summarizeOpenResearchBatch(ai, openCandidates, dateKey),
  ]);

  const mappedNews = mapBatchItems(
    newsRes.payload.items,
    newsCandidates,
    "A",
    (c) => (c.channel === "hf_model" ? "模型发布" : c.channel === "hn" ? "工程实践" : "行业动态")
  );
  const mappedOpen = mapBatchItems(
    openRes.payload.items,
    openCandidates,
    "B",
    (c) => (c.channel === "github" ? "开源项目" : "前沿论文")
  );

  // Interleave top items smoothly so users immediately see models, open-source repos, papers & industry news
  const mergedRaw: Array<Omit<DailyItemRow, "id" | "edition_date" | "rank">> = [];
  const seenUrls = new Set<string>();
  const pushUnique = (item?: Omit<DailyItemRow, "id" | "edition_date" | "rank">) => {
    if (!item) return;
    const norm = item.url.replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase();
    if (seenUrls.has(norm)) return;
    seenUrls.add(norm);
    mergedRaw.push(item);
  };

  let ni = 0;
  let oi = 0;
  // Lead with top 2 headline news/models, then alternate 1 news + 1 open-source/paper
  pushUnique(mappedNews[ni++]);
  pushUnique(mappedNews[ni++]);
  while ((ni < mappedNews.length || oi < mappedOpen.length) && mergedRaw.length < 26) {
    if (oi < mappedOpen.length) pushUnique(mappedOpen[oi++]);
    if (ni < mappedNews.length && mergedRaw.length < 26) pushUnique(mappedNews[ni++]);
  }

  const compactDate = dateKey.replaceAll("-", "");
  const finalItems: DailyItemRow[] = mergedRaw.map((item, idx) => ({
    ...item,
    id: `D${compactDate.slice(2)}-${String(idx + 1).padStart(2, "0")}`,
    edition_date: dateKey,
    rank: idx + 1,
  }));

  const headline = newsRes.payload.headline || `${dateKey} AI 前沿日报`;
  const overview =
    newsRes.payload.overview && newsRes.payload.overview.length > 0 ? newsRes.payload.overview : [headline];
  const modelUsed = newsRes.model !== "rss-fallback" ? newsRes.model : openRes.model;

  const overviewJson = JSON.stringify(overview);
  const statements: D1PreparedStatement[] = [
    db.prepare(`DELETE FROM daily_items WHERE edition_date = ?`).bind(dateKey),
    db
      .prepare(
        `INSERT INTO daily_editions (date, headline, overview, model, source_count, item_count, generated_at)
         VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(date) DO UPDATE SET
           headline=excluded.headline,
           overview=excluded.overview,
           model=excluded.model,
           source_count=excluded.source_count,
           item_count=excluded.item_count,
           generated_at=datetime('now')`
      )
      .bind(dateKey, headline.slice(0, 80), overviewJson, modelUsed, activeSources, finalItems.length),
  ];

  for (const item of finalItems) {
    statements.push(
      db
        .prepare(
          `INSERT INTO daily_items (id, edition_date, rank, title, orig_title, url, source_name, tier, category, summary, published_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          item.id,
          item.edition_date,
          item.rank,
          item.title,
          item.orig_title,
          item.url,
          item.source_name,
          item.tier,
          item.category,
          item.summary,
          item.published_at
        )
    );
  }

  await db.batch(statements);

  const savedEdition = (await db
    .prepare(`SELECT * FROM daily_editions WHERE date = ?`)
    .bind(dateKey)
    .first()) as DailyEditionRow;

  return { edition: savedEdition, items: finalItems };
}
