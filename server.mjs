// TRANSITION·2D — Render web service
// Serves the built Vite SPA from /dist and proxies AI calls to the
// Google Gemini API, keeping GEMINI_API_KEY server-side.

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Base64 PDFs/images travel in the request body — allow generous payloads.
app.use(express.json({ limit: "25mb" }));

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.post("/api/gemini", async (req, res) => {
  const key = process.env.GEMINI_API_KEY || process.env.CAREERSCAN_API_KEY || process.env.CAREERSCAN;
  if (!key) {
    return res.status(500).json({ error: "GEMINI_API_KEY, CAREERSCAN_API_KEY, or CAREERSCAN is not configured on this service" });
  }

  const body = req.body || {};

  // Guardrails: cap output tokens server-side regardless of what the client sends.
  body.generationConfig = {
    ...(body.generationConfig || {}),
    maxOutputTokens: Math.min(body.generationConfig?.maxOutputTokens || 1024, 4096),
  };

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify(body),
      }
    );
    const text = await upstream.text();
    res.status(upstream.status).type("application/json").send(text);
  } catch (e) {
    res.status(502).json({ error: "Upstream Gemini request failed", detail: String(e) });
  }
});

// Serve SPA: use Vite middleware in dev, static files in production
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const dist = path.join(__dirname, "dist");
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`TRANSITION·2D listening on http://0.0.0.0:${port} (model: ${GEMINI_MODEL})`);
});
