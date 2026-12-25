import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");
const PACKS_DIR = path.join(__dirname, "packs");
const WORDS_DIR = path.join(__dirname, "mobile", "assets", "words");

const PACK_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const ALLOWED_WORD_IMAGES = new Set([
  "apple.png",
  "book.png",
  "house.png",
  "milk.png",
  "tea.png",
  "water.png",
]);

const app = new Hono();

async function sendHtml(c, relativePath) {
  const fullPath = path.join(PUBLIC_DIR, relativePath);
  const html = await readFile(fullPath, "utf8");
  return c.html(html);
}

app.get("/api/health", (c) =>
  c.json({ ok: true, app: "Angrezzo", runtime: "node" })
);

// Local-only mode stub so client shell checks never fail without Cloudflare D1/auth.
app.get("/api/me", (c) =>
  c.json({ ok: true, mode: "local", user: null, mayShare: false })
);

app.get("/api/packs", async (c) => {
  try {
    const entries = await readdir(PACKS_DIR);
    const ids = entries
      .filter((name) => name.endsWith(".json"))
      .map((name) => name.slice(0, -5))
      .sort();
    return c.json({ ok: true, packs: ids });
  } catch {
    return c.json({ ok: true, packs: [] });
  }
});

app.get("/api/packs/:id", async (c) => {
  const id = c.req.param("id");
  if (!PACK_ID_RE.test(id)) {
    return c.json({ error: "Invalid pack id" }, 400);
  }
  const resolved = path.resolve(PACKS_DIR, `${id}.json`);
  if (!resolved.startsWith(PACKS_DIR + path.sep)) {
    return c.json({ error: "Forbidden" }, 403);
  }
  try {
    const raw = await readFile(resolved, "utf8");
    return new Response(raw, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return c.json({ error: "Pack not found" }, 404);
  }
});

app.get("/assets/words/:name", async (c) => {
  const name = c.req.param("name");
  if (!ALLOWED_WORD_IMAGES.has(name)) {
    return c.text("Not found", 404);
  }
  const fullPath = path.join(WORDS_DIR, name);
  const bytes = await readFile(fullPath);
  return new Response(bytes, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
    },
  });
});

app.get("/manifest.webmanifest", (c) =>
  c.json(
    {
      name: "Angrezzo",
      short_name: "Angrezzo",
      description: "Hindi-to-English language learning app with pictures, pronunciation, and spaced repetition.",
      start_url: "/app/",
      display: "standalone",
      background_color: "#0B1F4D",
      theme_color: "#0B1F4D",
      icons: [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        {
          src: "/icons/icon-maskable-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    },
    200,
    { "Content-Type": "application/manifest+json; charset=utf-8" }
  )
);

app.get("/", (c) => sendHtml(c, "app/index.html"));
app.get("/app", (c) => sendHtml(c, "app/index.html"));
app.get("/app/", (c) => sendHtml(c, "app/index.html"));
app.get("/design", (c) => sendHtml(c, "design/index.html"));
app.get("/design/", (c) => sendHtml(c, "design/index.html"));
app.get("/edge-test", (c) => sendHtml(c, "edge-test/index.html"));
app.get("/edge-test/", (c) => sendHtml(c, "edge-test/index.html"));

app.use("/*", serveStatic({ root: "./public" }));

app.notFound((c) => c.text("Not found", 404));

const port = Number(process.env.PORT) || 3000;
const hostname = "0.0.0.0";

serve({ fetch: app.fetch, port, hostname }, (info) => {
  console.log(`Angrezzo running on http://${hostname}:${info.port}`);
});
