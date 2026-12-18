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
  title: string;
  url: string;
  snippet: string;
  publishedMs: number;
  publishedIso: string;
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

// All 18 public RSS/Atom sources aligned with AIHOT (10 T1 official/research + 8 T2 media/independent)
export const AI_SOURCES: FeedSource[] = [
  { id: "rss-openai-news", name: "OpenAI News", tier: "T1", url: "https://openai.com/news/rss.xml", tags: ["官方"] },
  { id: "rss-google-deepmind", name: "Google DeepMind", tier: "T1", url: "https://deepmind.google/blog/rss.xml", tags: ["官方"] },
  { id: "rss-google-research", name: "Google Research", tier: "T1", url: "https://research.google/blog/rss/", tags: ["官方", "研究"] },
  { id: "rss-hugging-face", name: "Hugging Face Blog", tier: "T1", url: "https://huggingface.co/blog/feed.xml", tags: ["官方", "开源"] },
  { id: "rss-microsoft-research", name: "Microsoft Research", tier: "T1", url: "https://www.microsoft.com/en-us/research/feed/", tags: ["官方", "研究"] },
  { id: "rss-nvidia-blog", name: "NVIDIA Blog", tier: "T1", url: "https://blogs.nvidia.com/feed/", tags: ["官方"] },
  { id: "rss-aws-ml", name: "AWS Machine Learning Blog", tier: "T1", url: "https://aws.amazon.com/blogs/machine-learning/feed/", tags: ["官方", "工程"] },
  { id: "rss-github-ai", name: "GitHub Blog · AI & ML", tier: "T1", url: "https://github.blog/ai-and-ml/feed/", tags: ["官方"] },
  { id: "rss-mistral", name: "Mistral AI", tier: "T1", url: "https://mistral.ai/news/rss", tags: ["官方"] },
  { id: "rss-bair", name: "Berkeley AI Research", tier: "T1", url: "https://bair.berkeley.edu/blog/feed.xml", tags: ["研究"] },
  { id: "rss-the-verge-ai", name: "The Verge · AI", tier: "T2", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", tags: ["媒体"] },
  { id: "rss-techcrunch-ai", name: "TechCrunch · AI", tier: "T2", url: "https://techcrunch.com/category/artificial-intelligence/feed/", tags: ["媒体"] },
  { id: "rss-ars-technica-ai", name: "Ars Technica · AI", tier: "T2", url: "https://arstechnica.com/ai/feed/", tags: ["媒体"] },
  { id: "rss-mit-tech-review-ai", name: "MIT Technology Review · AI", tier: "T2", url: "https://www.technologyreview.com/topic/artificial-intelligence/feed", tags: ["媒体"] },
  { id: "rss-the-decoder", name: "The Decoder", tier: "T2", url: "https://the-decoder.com/feed/", tags: ["媒体"] },
  { id: "rss-simon-willison", name: "Simon Willison", tier: "T2", url: "https://simonwillison.net/atom/everything/", tags: ["个人"] },
  { id: "rss-import-ai", name: "Import AI", tier: "T2", url: "https://importai.substack.com/feed", tags: ["周刊"] },
  { id: "rss-latent-space", name: "Latent Space", tier: "T2", url: "https://www.latent.space/feed", tags: ["个人"] },
];

const ALLOWED_DAILY_CATS = new Set(["模型发布", "研究前沿", "开源工具", "工程实践", "行业动态"]);
const WORKERS_AI_MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/qwen/qwen2.5-coder-32b-instruct",
] as const;

export function beijingDateKey(now = new Date()): string {
  const cst = new Date(now.getTime() + 8 * 3600 * 1000);
  return cst.toISOString().slice(0, 10);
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
  // Atom: <link rel="alternate" href="..." /> or <link href="..." />
  const alt = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i)
    || block.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["'][^>]*\/?>/i);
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

    const rawDate = tagText(block, "pubDate") || tagText(block, "published") || tagText(block, "updated") || tagText(block, "dc:date");
    const publishedMs = parseDateMs(rawDate);
    const rawDesc = tagText(block, "description") || tagText(block, "summary") || tagText(block, "content:encoded") || tagText(block, "content");
    const snippet = stripHtml(rawDesc).slice(0, 220);

    out.push({
      sourceId: source.id,
      sourceName: source.name,
      tier: source.tier,
      title,
      url,
      snippet,
      publishedMs,
      publishedIso: publishedMs ? new Date(publishedMs).toISOString() : "",
    });
  }
  return out;
}

async function fetchSingleFeed(source: FeedSource): Promise<{ sourceId: string; articles: RawArticle[] }> {
  const res = await fetch(source.url, {
    headers: {
      "user-agent": "VisioLab-Daily/1.0 (+https://learn.yh521.top)",
      accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
    },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  return { sourceId: source.id, articles: parseFeedXml(xml, source) };
}

export async function collectCandidates(): Promise<{ candidates: RawArticle[]; activeSources: number }> {
  const settled = await Promise.allSettled(AI_SOURCES.map(fetchSingleFeed));
  const now = Date.now();
  const maxAgeMs = 14 * 24 * 3600 * 1000; // 14-day window to guarantee rich editions even on quiet weekends
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const perSource = new Map<string, number>();
  const pool: RawArticle[] = [];
  let activeSources = 0;

  for (const r of settled) {
    if (r.status !== "fulfilled" || r.value.articles.length === 0) continue;
    activeSources++;
    for (const art of r.value.articles) {
      if (art.publishedMs && now - art.publishedMs > maxAgeMs) continue;
      const normUrl = art.url.replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase();
      const normTitle = art.title.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "");
      if (seenUrls.has(normUrl) || (normTitle && seenTitles.has(normTitle))) continue;
      const cnt = perSource.get(art.sourceId) || 0;
      if (cnt >= 3) continue;
      seenUrls.add(normUrl);
      if (normTitle) seenTitles.add(normTitle);
      perSource.set(art.sourceId, cnt + 1);
      pool.push(art);
    }
  }

  // Score: recency + T1 official boost
  pool.sort((a, b) => {
    const score = (x: RawArticle) => {
      const ageHours = x.publishedMs ? Math.max(0, (now - x.publishedMs) / 3600000) : 120;
      const tierBonus = x.tier === "T1" ? 18 : 0;
      return tierBonus - ageHours * 0.45;
    };
    return score(b) - score(a);
  });

  return { candidates: pool.slice(0, 24), activeSources };
}

interface AiDigestPayload {
  headline: string;
  overview: string[];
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

function parseAiJson(rawText: string): AiDigestPayload | null {
  const cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```json\s*/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Partial<AiDigestPayload>;
    if (!Array.isArray(parsed.items) || parsed.items.length === 0) return null;
    return {
      headline: typeof parsed.headline === "string" && parsed.headline.trim() ? parsed.headline.trim() : "今日 AI 热点速览",
      overview: Array.isArray(parsed.overview)
        ? parsed.overview.map((x) => String(x).trim()).filter(Boolean).slice(0, 4)
        : [],
      items: parsed.items,
    };
  } catch {
    return null;
  }
}

async function summarizeWithAi(
  ai: Ai | undefined,
  candidates: RawArticle[],
  dateKey: string
): Promise<{ digest: AiDigestPayload; model: string }> {
  const listText = candidates
    .map(
      (c, i) =>
        `[A${i + 1}] (${c.tier} · ${c.sourceName}) ${c.title}${c.snippet ? ` — ${c.snippet.slice(0, 150)}` : ""}`
    )
    .join("\n");

  const systemPrompt = `你是「视界课 · VisioLab」的资深 AI 技术主编。你的读者是关注大语言模型、计算机视觉与人工智能工程的开发者与学习者。
请从候选文章中精选 10~12 条最有技术含金量或行业影响力的热点（优先覆盖 T1 官方发布、重磅模型、开源工具与深度技术解析，剔除纯公关水文或重复报道）。
关键要求：
1. 每条输出中的 "id" 必须严格照抄候选列表方括号里的编号（如 "A1"、"A2"），严禁自行改号或错位。
2. "headline" 必须是具体、有信息量的今日总标题（包含 1~2 个当天最受关注的公司或技术词，不要写"AI热点速览"等空泛标题）。
3. "overview" 必须写 3 条具体看点，每条 22~42 字，点出具体模型、工具或事件，不要写"重磅模型发布"之类的占位词。
严格只输出合法 JSON，不要输出任何额外解释或 Markdown 标记，格式如下：
{
  "headline": "24字以内的具体今日总标题",
  "overview": ["具体看点1（22~42字）", "具体看点2（22~42字）", "具体看点3（22~42字）"],
  "items": [
    {
      "id": "A1",
      "title_zh": "精炼中文标题（保留专有名词如 OpenAI/Qwen/DeepSeek/CUDA，28字以内）",
      "category": "从以下五选一：模型发布 / 研究前沿 / 开源工具 / 工程实践 / 行业动态",
      "summary_zh": "60~95字的中文核心导读，讲清楚发布了什么、核心亮点以及为什么值得关注"
    }
  ]
}`;

  const userPrompt = `今天是 ${dateKey}。以下是候选条目（编号 A1 到 A${candidates.length}）：\n\n${listText}\n\n请精选并按重要性排序输出 JSON。`;

  if (ai) {
    for (const model of WORKERS_AI_MODELS) {
      try {
        const res = await (ai as unknown as { run: (m: string, input: unknown) => Promise<unknown> }).run(model, {
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.2,
          max_tokens: 2800,
        });
        const text = extractAiText(res);
        const parsed = parseAiJson(text);
        if (parsed && parsed.items.length >= 4) {
          return { digest: parsed, model };
        }
      } catch (err) {
        console.error(JSON.stringify({ level: "warn", stage: "workers_ai", model, err: String(err) }));
      }
    }
  }

  // Deterministic fallback if AI unavailable (never fails silently!)
  const fallbackItems = candidates.slice(0, 12).map((c, i) => ({
    id: `A${i + 1}`,
    title_zh: c.title,
    category: c.tier === "T1" ? "研究前沿" : "行业动态",
    summary_zh: c.snippet || `来自 ${c.sourceName} 的最新 AI 资讯，点击原文阅读完整内容。`,
  }));
  return {
    model: "rss-fallback",
    digest: {
      headline: `${dateKey} AI 前沿精选`,
      overview: [
        `汇总今日大模型、开源工具与前沿研究的核心更新。`,
        `涵盖官方研究机构与头部技术媒体的最新进展，点击直达原文。`,
      ],
      items: fallbackItems,
    },
  };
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

  const { candidates, activeSources } = await collectCandidates();
  if (candidates.length === 0) {
    throw new Error("未能从上游 RSS 信源拉取到文章，请稍后重试");
  }

  const { digest, model } = await summarizeWithAi(ai, candidates, dateKey);

  const candidateMap = new Map<string, RawArticle>();
  candidates.forEach((c, i) => candidateMap.set(`A${i + 1}`, c));

  const usedIds = new Set<string>();
  const finalItems: DailyItemRow[] = [];
  const compactDate = dateKey.replaceAll("-", "");

  for (const raw of digest.items) {
    const key = String(raw.id || "").trim().toUpperCase();
    const src = candidateMap.get(key);
    if (!src || usedIds.has(key)) continue;
    usedIds.add(key);
    const rank = finalItems.length + 1;
    const cat = ALLOWED_DAILY_CATS.has(raw.category) ? raw.category : src.tier === "T1" ? "研究前沿" : "行业动态";
    finalItems.push({
      id: `D${compactDate.slice(2)}-${String(rank).padStart(2, "0")}`,
      edition_date: dateKey,
      rank,
      title: String(raw.title_zh || src.title).trim().slice(0, 120),
      orig_title: src.title,
      url: src.url,
      source_name: src.sourceName,
      tier: src.tier,
      category: cat,
      summary: String(raw.summary_zh || src.snippet || "").trim().slice(0, 320),
      published_at: src.publishedIso,
    });
    if (finalItems.length >= 14) break;
  }

  const overviewJson = JSON.stringify(digest.overview.length ? digest.overview : [digest.headline]);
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
      .bind(dateKey, digest.headline.slice(0, 80), overviewJson, model, activeSources, finalItems.length),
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
