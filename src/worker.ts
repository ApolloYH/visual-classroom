import { AI_SOURCES, generateDailyEdition, type DailyEditionRow, type DailyItemRow } from "./daily";

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  AI: Ai;
}

const ITEM_ID_RE = /^[A-Za-z][A-Za-z0-9._-]{0,15}$/;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_CATEGORIES = new Set([
  "现代模型",
  "语言模型",
  "训练与推理",
  "计算机视觉",
  "生成与多模态",
  "数据结构",
  "组成原理",
  "操作系统",
  "计算机网络",
  "机器学习",
  "算法拓展",
  "前沿方向",
  "教学素材",
]);
const ALLOWED_LANGS = new Set(["中", "中英", "英"]);

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

async function ensureSchema(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS resource_likes (
        item_id TEXT NOT NULL,
        voter_hash TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (item_id, voter_hash)
      )`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_resource_likes_item ON resource_likes(item_id)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        category TEXT NOT NULL,
        language TEXT NOT NULL DEFAULT '英',
        description TEXT NOT NULL,
        submitter TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_submissions_status_created ON submissions(status, created_at DESC)`),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS daily_editions (
        date TEXT PRIMARY KEY,
        headline TEXT NOT NULL,
        overview TEXT NOT NULL,
        model TEXT NOT NULL DEFAULT '',
        source_count INTEGER NOT NULL DEFAULT 0,
        item_count INTEGER NOT NULL DEFAULT 0,
        generated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS daily_items (
        id TEXT PRIMARY KEY,
        edition_date TEXT NOT NULL,
        rank INTEGER NOT NULL DEFAULT 0,
        title TEXT NOT NULL,
        orig_title TEXT NOT NULL DEFAULT '',
        url TEXT NOT NULL,
        source_name TEXT NOT NULL,
        tier TEXT NOT NULL DEFAULT 'T2',
        category TEXT NOT NULL DEFAULT '行业动态',
        summary TEXT NOT NULL,
        published_at TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    ),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_daily_items_date_rank ON daily_items(edition_date, rank ASC)`),
  ]);
}

async function computeVoterHash(request: Request): Promise<string> {
  const clientId = (request.headers.get("x-visitor-id") || "").trim().slice(0, 64);
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const ipPrefix = ip.includes(".")
    ? ip.split(".").slice(0, 3).join(".")
    : ip.split(":").slice(0, 4).join(":");
  const raw = clientId ? `visiolab:v1:${clientId}:${ipPrefix}` : `visiolab:v1:ip:${ip}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(digest).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function validateUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (!parsed.hostname || parsed.hostname === "localhost" || /^127\.|^10\.|^192\.168\./.test(parsed.hostname)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

let schemaReady = false;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (!url.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204 });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        ok: true,
        service: "visual-classroom",
        runtime: "cloudflare-workers",
        sources: AI_SOURCES.length,
      });
    }

    try {
      if (!schemaReady) {
        await ensureSchema(env.DB);
        schemaReady = true;
      }

      // GET /api/daily?date=YYYY-MM-DD -> latest or specific edition + archive dates
      if (url.pathname === "/api/daily" && request.method === "GET") {
        const reqDate = url.searchParams.get("date") || "";
        const datesRes = await env.DB.prepare(
          `SELECT date, headline, item_count FROM daily_editions ORDER BY date DESC LIMIT 30`
        ).all();
        const editions = (datesRes.results || []) as Array<{ date: string; headline: string; item_count: number }>;

        const targetDate = reqDate && DATE_KEY_RE.test(reqDate) ? reqDate : editions[0]?.date || "";
        if (!targetDate) {
          ctx.waitUntil(
            generateDailyEdition(env.DB, env.AI, { force: false }).catch((err) => {
              console.error(JSON.stringify({ level: "error", scope: "daily_auto_seed", error: String(err) }));
            })
          );
          return json({ edition: null, items: [], editions: [] });
        }

        const [edRes, itemsRes] = await env.DB.batch([
          env.DB.prepare(`SELECT * FROM daily_editions WHERE date = ?`).bind(targetDate),
          env.DB.prepare(`SELECT * FROM daily_items WHERE edition_date = ? ORDER BY rank ASC`).bind(targetDate),
        ]);
        const edition = ((edRes.results || [])[0] as DailyEditionRow | undefined) || null;
        const items = (itemsRes.results || []) as unknown as DailyItemRow[];
        let overview: string[] = [];
        if (edition?.overview) {
          try {
            const parsed = JSON.parse(edition.overview);
            overview = Array.isArray(parsed) ? parsed.map(String) : [edition.overview];
          } catch {
            overview = [edition.overview];
          }
        }
        return json({
          edition: edition
            ? {
                date: edition.date,
                headline: edition.headline,
                overview,
                item_count: edition.item_count,
              }
            : null,
          items,
          editions,
        });
      }

      // POST /api/daily/generate -> trigger daily generation (6h cooldown unless fresh)
      if (url.pathname === "/api/daily/generate" && request.method === "POST") {
        const result = await generateDailyEdition(env.DB, env.AI, { force: false });
        return json({
          ok: true,
          skipped: Boolean(result.skipped),
          date: result.edition.date,
          model: result.edition.model,
          itemCount: result.items.length,
          sourceCount: result.edition.source_count,
        });
      }

      // GET /api/likes -> aggregate counts, current visitor's likes, top 15
      if (url.pathname === "/api/likes" && request.method === "GET") {
        const voterHash = await computeVoterHash(request);
        const [countsRes, mineRes] = await env.DB.batch([
          env.DB.prepare(
            `SELECT item_id, COUNT(*) AS count FROM resource_likes GROUP BY item_id ORDER BY count DESC`
          ),
          env.DB.prepare(`SELECT item_id FROM resource_likes WHERE voter_hash = ?`).bind(voterHash),
        ]);

        const counts: Record<string, number> = {};
        const top: Array<{ id: string; count: number }> = [];
        for (const row of (countsRes.results || []) as Array<{ item_id: string; count: number }>) {
          const c = Number(row.count) || 0;
          counts[row.item_id] = c;
          if (top.length < 15) top.push({ id: row.item_id, count: c });
        }
        const mine = ((mineRes.results || []) as Array<{ item_id: string }>).map((r) => r.item_id);
        return json({ counts, mine, top });
      }

      // POST /api/likes/:id -> toggle like
      const likeMatch = url.pathname.match(/^\/api\/likes\/([^/]+)$/);
      if (likeMatch && request.method === "POST") {
        const itemId = decodeURIComponent(likeMatch[1]);
        if (!ITEM_ID_RE.test(itemId)) {
          return json({ error: "Invalid resource ID" }, 400);
        }

        const voterHash = await computeVoterHash(request);
        const existing = await env.DB.prepare(
          `SELECT 1 AS ok FROM resource_likes WHERE item_id = ? AND voter_hash = ?`
        )
          .bind(itemId, voterHash)
          .first();

        let liked: boolean;
        if (existing) {
          await env.DB.prepare(`DELETE FROM resource_likes WHERE item_id = ? AND voter_hash = ?`)
            .bind(itemId, voterHash)
            .run();
          liked = false;
        } else {
          await env.DB.prepare(`INSERT OR IGNORE INTO resource_likes (item_id, voter_hash) VALUES (?, ?)`)
            .bind(itemId, voterHash)
            .run();
          liked = true;
        }

        const row = (await env.DB.prepare(`SELECT COUNT(*) AS count FROM resource_likes WHERE item_id = ?`)
          .bind(itemId)
          .first()) as { count: number } | null;

        return json({ id: itemId, liked, count: Number(row?.count || 0) });
      }

      // GET /api/submissions -> latest 20 community submissions
      if (url.pathname === "/api/submissions" && request.method === "GET") {
        const res = await env.DB.prepare(
          `SELECT id, title, url, category, language, description, submitter, status, created_at
           FROM submissions
           WHERE status != 'rejected'
           ORDER BY id DESC
           LIMIT 20`
        ).all();
        return json({ submissions: res.results || [] });
      }

      // POST /api/submissions -> create new community resource recommendation
      if (url.pathname === "/api/submissions" && request.method === "POST") {
        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return json({ error: "请求体格式无效" }, 400);
        }

        if (typeof body.website === "string" && body.website.trim().length > 0) {
          return json({ ok: true, id: 0 }, 201);
        }

        const title = cleanText(body.title, 60);
        const rawUrl = cleanText(body.url, 300);
        const category = cleanText(body.category, 24);
        const language = cleanText(body.language, 8) || "英";
        const description = cleanText(body.description, 260);
        const submitter = cleanText(body.submitter, 30);

        if (title.length < 2) return json({ error: "请填写至少 2 个字的资源名称" }, 400);
        const validUrl = validateUrl(rawUrl);
        if (!validUrl) return json({ error: "请填写有效的 http(s) 网址" }, 400);
        if (!ALLOWED_CATEGORIES.has(category)) return json({ error: "请选择有效的所属学科" }, 400);
        if (!ALLOWED_LANGS.has(language)) return json({ error: "请选择有效的语言标签" }, 400);
        if (description.length < 6) return json({ error: "请填写至少 6 个字的推荐理由或演示看点" }, 400);

        const dup = await env.DB.prepare(
          `SELECT id FROM submissions WHERE lower(rtrim(url, '/')) = lower(rtrim(?, '/')) LIMIT 1`
        )
          .bind(validUrl)
          .first();
        if (dup) {
          return json({ error: "该网址已经被推荐过了，感谢你的热心分享！" }, 409);
        }

        const inserted = await env.DB.prepare(
          `INSERT INTO submissions (title, url, category, language, description, submitter)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
          .bind(title, validUrl, category, language, description, submitter)
          .run();

        const created = await env.DB.prepare(
          `SELECT id, title, url, category, language, description, submitter, status, created_at
           FROM submissions WHERE id = ?`
        )
          .bind(inserted.meta.last_row_id)
          .first();

        return json({ ok: true, submission: created }, 201);
      }

      return json({ error: "Not Found" }, 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          level: "error",
          path: url.pathname,
          method: request.method,
          message: err instanceof Error ? err.message : String(err),
        })
      );
      return json({ error: "服务暂时繁忙，请稍后再试" }, 500);
    }
  },

  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(
      (async () => {
        try {
          if (!schemaReady) {
            await ensureSchema(env.DB);
            schemaReady = true;
          }
          const res = await generateDailyEdition(env.DB, env.AI, { force: true });
          console.log(
            JSON.stringify({
              level: "info",
              event: "daily_cron_completed",
              date: res.edition.date,
              model: res.edition.model,
              sources: res.edition.source_count,
              items: res.items.length,
            })
          );
        } catch (err) {
          console.error(
            JSON.stringify({
              level: "error",
              event: "daily_cron_failed",
              message: err instanceof Error ? err.message : String(err),
            })
          );
        }
      })()
    );
  },
} satisfies ExportedHandler<Env>;
