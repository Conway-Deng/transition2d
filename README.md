# TRANSITION·2D — Render deployment pack (Gemini edition)

2D barcode migration readiness platform (GS1 Singapore / IMDA OIP Call 29 MVP).
Single Render **web service**: Express serves the built Vite SPA and proxies
the two AI features (Auto-Discover extraction, AI Advisor) to the
**Google Gemini API** (`gemini-2.5-flash`). The API key never reaches the
browser.

## Deploy — Option A: Blueprint (render.yaml)

1. Push this folder to a GitHub/GitLab repo.
2. Render dashboard → New → Blueprint → select the repo.
   Build/start commands and the free plan are read from `render.yaml`.
3. When prompted, set `GEMINI_API_KEY` (get one at https://aistudio.google.com/apikey).
4. Deploy. Done — one service, no database, ephemeral filesystem is fine
   (all state is in-session demo data).

## Deploy — Option B: manual web service

New → Web Service → connect repo →
Build command: `npm install && npm run build` ·
Start command: `npm start` ·
Add env var `GEMINI_API_KEY`.

## Local development

```bash
npm install
npm run build && GEMINI_API_KEY=xxx npm start   # production-style on :3000
# or hot reload:
GEMINI_API_KEY=xxx node server.mjs &            # API on :3000
npm run dev                                     # Vite on :5173, proxies /api
```

Without a key, the app still fully works except live AI calls — the sample
Auto-Discover demo has an offline fallback, and the Advisor shows a clean
unavailable message.

## Notes

- **Model**: pinned server-side via `GEMINI_MODEL` (default `gemini-2.5-flash`).
  Output tokens capped at 4096 server-side so the public endpoint can't be
  abused for long generations.
- **Extraction JSON**: the Auto-Discover call uses Gemini's
  `responseMimeType: "application/json"` for guaranteed-parseable output.
- **Free tier**: Render free web services spin down after ~15 min idle;
  first request after that takes ~30–60s. For a live evaluation demo, either
  warm it up beforehand or use the Starter plan for the demo week.
- **Public endpoint**: anyone with the URL can spend your Gemini quota.
  Set quota limits on the key in Google AI Studio / Cloud console before
  sharing the link.
