# 🔭 DevScope — GitHub Profile Analytics

A full-stack web app: search any GitHub username and get an interactive dashboard with language breakdown, stars/forks charts, activity heatmap, a filterable repository explorer, and a head-to-head developer comparison.

**Author:** [Deepti Baghel](https://github.com/DeeptiBaghel-hub) · [LinkedIn](https://www.linkedin.com/in/deepti-baghel-a37491327)

> **Deployment:** Follow the Render + Vercel steps below to deploy the API and frontend. Add public demo/API URLs here only after verifying the deployments.  
> **Screenshots:** Add `docs/overview.png`, `docs/dark.png`, and `docs/mobile.png` after capturing the deployed interface.

## 🧱 How it fits together

```
 Browser (React)  ──►  Express API (Node)  ──►  GitHub REST API
 UI + charts           validate · cache ·        source of data
 + app state           rate-limit · hide token
```

The browser never talks to GitHub directly. It makes **one** request to the DevScope API, which fetches from GitHub, trims and caches the result, and keeps the access token on the server. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for diagrams and design decisions, and [`docs/INTERVIEW_GUIDE.md`](docs/INTERVIEW_GUIDE.md) for talking points.

## 📁 Project structure

```
devscope/
├── frontend/                      # React app (Vite)
│   ├── index.html                 # app entry and social metadata
│   ├── vite.config.mjs            # dev server proxy and Vitest config
│   ├── public/                    # icons and social preview image
│   └── src/
│       ├── services/api.js        # the ONLY file that talks to the backend (axios)
│       ├── context/               # GithubContext (data flow) + GithubReducer (pure state logic)
│       ├── components/            # Search (autocomplete), ProfileCard, HealthCard, Insights, ActivityCard,
│       │   └── charts/            #   RepoExplorer, RepoCard, Discover, Compare, People, Bar, Doughnut, Timeline, Radar
│       ├── hooks/                 # useTheme, useChartTheme, useDebouncedValue
│       ├── utils/                 # pure helpers: insights, health score, activity, timeline, compare
│       └── styles.css             # design system (CSS variables, light/dark themes)
├── backend/                       # Express API (Node.js)
│   ├── src/
│   │   ├── server.js              # starts the HTTP server
│   │   ├── app.js                 # builds the Express app (middleware + routes)
│   │   ├── config.js              # environment variables -> config object
│   │   ├── routes/                # users.js (profile), discover.js (autocomplete, trending), meta.js (health, rate-limit)
│   │   ├── services/              # githubClient.js (GitHub API), profileService.js, discoverService.js
│   │   ├── middleware/            # errorHandler.js (consistent JSON errors)
│   │   └── utils/                 # TtlCache, cachedFetch (cache + stale-while-error), HttpError, validateUsername
│   └── test/                      # node:test suites + a fake GitHub client
├── docs/                          # ARCHITECTURE.md, INTERVIEW_GUIDE.md
├── .github/workflows/ci.yml       # runs backend + frontend tests/build on every push
├── render.yaml                    # one-click backend deploy config (Render)
└── package.json                   # root scripts: install:all, dev, test, build
```

## ✨ Features
- 🔎 **Search with autocomplete** — debounced username suggestions with keyboard navigation (↑ ↓ Enter Esc), `/` to focus, recent searches, ★ saved profiles, shareable links (`/?user=torvalds`)
- 💚 **Profile health score** — a 0–100 checklist (profile completeness, repo quality, activity, impact) with the biggest quick wins to improve your own profile
- 🔥 **Discover** — trending new repositories (today / this week / this month) filtered by language; click an owner to open their profile
- ⚔️ **Compare mode** — two developers side by side with a radar chart and a shareable link (`/?compare=alice,bob`)
- 🧠 **Profile insights** — top language, most-starred repo, average stars, original vs forked, last push, top topics
- 📈 **Activity view** — 12-week heatmap and event feed from public GitHub events
- 📊 **Charts** — stars per language, most starred / forked repositories, repositories created per year, language bar
- 📚 **Repository explorer** — filter by text, language and type; sort by stars, forks, recency or name
- 👥 **Network explorer** — followers / following with infinite scroll
- 🌗 **Light / dark theme**, responsive down to mobile, skeleton loaders, share link & JSON export
- 🛡️ **Backend**: input validation, in-memory TTL caches with stale-while-error, per-IP rate limiting, CORS allow-list, security headers, consistent error format, GitHub token kept server-side

## 🚀 Run locally

Requires **Node.js 22.12+**.

```powershell
git clone https://github.com/DeeptiBaghel-hub/devscope.git
cd devscope
npm run install:all                    # Install root, backend, and frontend dependencies
Copy-Item backend/.env.example backend/.env  # Optional: add a GitHub token (see below)
npm run dev                             # API on :5000, React on :3000
```

Open http://localhost:3000. In development the Vite dev server proxies `/api/*` to the backend, so no frontend configuration is needed.

### Environment variables

| Where | Variable | Purpose |
|---|---|---|
| backend | `PORT` | API port (default `5000`) |
| backend | `GITHUB_TOKEN` | _Optional._ Token with **no scopes**: raises GitHub's limit from 60 to 5,000 requests/hour. Stays on the server. |
| backend | `CORS_ORIGIN` | Comma-separated frontend URLs allowed to call the API (default `http://localhost:3000`) |
| backend | `CACHE_TTL_SECONDS` | How long a profile is cached (default `300`) |
| backend | `SUGGEST_TTL_SECONDS` / `TRENDING_TTL_SECONDS` | Cache lifetime for autocomplete (default `600`) and trending (default `3600`). GitHub's Search API is tightly rate-limited, so these are longer. |
| backend | `RATE_LIMIT_PER_MIN` | Max requests per minute per IP (default `60`) |
| frontend | `VITE_API_URL` | Deployed backend URL. Leave empty in local development. |

## 🔌 API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/:username/profile` | User, repos, followers, following and recent events in one response. Header `X-Cache: HIT \| MISS \| STALE` |
| GET | `/api/search/users?q=oct` | Up to 6 username suggestions (cached ~10 min) |
| GET | `/api/trending?language=Python&period=week` | Newest repos ranked by stars; `period` = `day` \| `week` \| `month` (cached ~1 hour) |
| GET | `/api/rate-limit` | Remaining GitHub API budget of the server |
| GET | `/api/health` | Liveness check |

Errors always look like `{ "error": { "code": "not_found", "message": "No such GitHub user." } }` with status `400` (invalid username / query / period / language), `404`, `429` (rate limited) or `502` (GitHub problem).

## ✅ Tests

```bash
npm test          # backend (node:test) + frontend (Vitest + React Testing Library)
```

- **Backend:** API tests run the real Express app over HTTP against a fake GitHub client (caching, validation, error mapping, CORS, rate limiting, data trimming, graceful degradation).
- **Frontend:** reducer and utility unit tests, plus integration tests that render the whole app with a mocked API.

## 🔐 Dependency security

The backend and production frontend dependency audits are clean. npm may still report advisories in frontend development-only build/test tooling; check `npm audit` for current details. These packages are not included in the production frontend bundle.

## 🌐 Deploy (free tiers)

**1) Backend → [Render](https://render.com)**
1. Push the repo to GitHub. On Render: **New → Blueprint** (it reads `render.yaml`) or **New → Web Service** with root directory `backend`, build `npm install`, start `npm start`.
2. Choose the **Free** plan. Add `GITHUB_TOKEN` (optional) and, after step 2 below, `CORS_ORIGIN`.
3. Copy the service URL, e.g. `https://devscope-api.onrender.com`.

**2) Frontend → [Vercel](https://vercel.com)**
1. **Add New → Project**, import the repo, set **Root Directory** to `frontend`.
2. Add environment variable `VITE_API_URL` = your Render URL (no trailing slash). Deploy.
3. Go back to Render and set `CORS_ORIGIN` to your Vercel URL (comma-separate if you have several). Redeploy the API.

**Note:** Render's free web services go to sleep after ~15 minutes without traffic, so the first request after a pause can take up to a minute. The UI shows a "server is waking up" message. Open the site once before a demo or interview to warm it up.

Finally, set the absolute URL of `og-image.png` in `frontend/index.html` (`og:image`) so link previews work on LinkedIn/WhatsApp.

## 🙏 Acknowledgements
DevScope began as a fork of *Githuber Rover* by SHIKI65536 (itself inspired by John Smilga's *GitHub User*). The redesigned UI, the Express backend, the architecture, tests and CI in this version were built by Deepti Baghel.
