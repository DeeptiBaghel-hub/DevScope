# Interview Guide — DevScope

Use this to explain the project confidently. Read it once, then practise saying the answers in your own words.

## 30-second pitch

> "DevScope is a full-stack GitHub analytics app. You type a username and get a dashboard — languages and stars charts, an activity heatmap, a profile health score with improvement tips, a filterable repository explorer, a compare mode with a radar chart, and a Discover tab for trending repos. The frontend is React; the backend is a small Express API that talks to GitHub on the browser's behalf, so the access token stays on the server, responses are cached, and requests are validated and rate-limited. I started from an open-source frontend-only project, redesigned the whole UI, and built the backend, tests and CI myself."

## 2-minute walkthrough (demo order)

1. **Search** a username → "The browser makes one request to my API, not five to GitHub."
2. **Overview**: profile card, stats, insights, language bar, activity heatmap, charts.
3. **Repositories tab**: filter + sort → "All client-side on data already loaded."
4. **Compare tab**: two users side by side, radar chart, then copy the shareable link.
5. **Discover tab**: trending repos by language; click an owner to open their profile.
   Also show **autocomplete**: type 3 letters, use ↑ ↓ Enter. And the **Profile health** card on your own profile: "it tells me exactly what to improve".
6. **Theme toggle** and **mobile view** (resize the window).
7. Open the browser **Network tab** → show `/api/users/<name>/profile` and the `X-Cache: HIT` header on the second search.
8. Show the repo: `frontend/` and `backend/` folders, then `backend/src/services/profileService.js`.

## Folder-by-folder explanation

**`frontend/src`**
- `services/api.js` — the only file that calls the backend.
- `context/GithubContext.js` — fetches data and puts it in React context. `GithubReducer.js` — pure state logic, unit-tested.
- `components/` — UI pieces (Search, ProfileCard, Insights, ActivityCard, RepoExplorer, Compare, charts).
- `utils/` — pure helper functions (insights, heatmap, formatting), unit-tested.
- `hooks/` — `useTheme` (dark/light with localStorage), `useChartTheme`.

**`backend/src`**
- `server.js` starts the server; `app.js` builds the Express app (security middleware, CORS, rate limit, routes).
- `routes/` — thin HTTP layer: validate input, call a service, send JSON.
- `services/githubClient.js` — only place that knows GitHub's API and the token. `profileService.js` — combines calls, trims data, caches.
- `middleware/errorHandler.js` — one consistent error format.
- `utils/` — `TtlCache`, `HttpError`, `validateUsername`.

## Likely questions and answers

**Why did you add a backend? GitHub's API works from the browser.**
Three reasons. (1) *Security:* a token in a React env var ends up in the public JavaScript bundle; on the server it stays secret. (2) *Quota:* GitHub allows 60 unauthenticated requests/hour per IP; the backend authenticates and caches, so repeat searches cost zero GitHub calls. (3) *Efficiency and control:* the browser makes one request instead of five, and I can validate, trim and normalise errors in one place.

**How does caching work?**
An in-memory map keyed by lowercase username with a 5-minute expiry and a 200-entry cap. A cache hit skips all five GitHub calls. If GitHub fails or rate-limits me and I have an expired entry, I serve it (stale-while-error) — except for 404s, because a deleted user shouldn't be shown.

**What are the limits of that cache?**
It lives in one server's memory, so it resets on restart and isn't shared between instances. For multiple instances I'd use Redis.

**What happens if one of the GitHub calls fails?**
I fetch repos, followers, following and events with `Promise.allSettled`. Repos are essential, so their failure is an error. The others are optional: the page still loads and the response is flagged `meta.partial = true`.

**How do you handle errors?**
The GitHub client maps upstream statuses to my own codes (`not_found`, `rate_limited`, `upstream_error`, `upstream_unreachable`). An error-handling middleware turns everything into `{ error: { code, message } }`, and the frontend shows a friendly message per case, including "server is waking up" when the backend is unreachable.

**How did you secure the API?**
Username validation against GitHub's rules, per-IP rate limiting, a CORS allow-list, `helmet` headers, no secrets in the frontend, and only whitelisted fields are forwarded (a test checks that private fields don't leak).

**Why Context + `useReducer` instead of Redux?**
The state is small and flows from one data source. A reducer keeps updates predictable and the logic is a pure function I can unit-test; Redux would be extra boilerplate for this size.

**How did you test it?**
Backend: `node:test` runs the real Express app over HTTP with a fake GitHub client injected, so tests cover caching, validation, CORS, rate limiting, error mapping and graceful degradation without the network. Frontend: unit tests for the reducer and helpers, plus integration tests that render the full app with a mocked API. CI runs both on every push.

**How does the search autocomplete work, and how do you avoid hammering the API?**
Three layers. On the frontend, a 350 ms debounce means one request after the user pauses instead of one per keystroke, and responses that arrive out of order are ignored. On the backend, the query is validated and results are cached for 10 minutes. Upstream, GitHub's Search API only allows about 10 requests/min without a token, so the cache matters.

**Why does Discover/trending have a longer cache?**
Trending results barely change within an hour, and GitHub's search limit is the tightest one, so caching for an hour keeps it cheap. If GitHub rate-limits me, the stale-while-error rule serves the last good list.

**How is the profile health score calculated?**
Fifteen weighted checks that sum to 100: profile completeness (30), repository quality (35), recent activity (20) and impact (15). It's a pure, unit-tested function. I'm clear it's a heuristic to guide improvements, not an official GitHub metric. I ran it on my own profile and fixed what it flagged.

**How did you avoid duplicating the caching logic across endpoints?**
I extracted one helper, `cachedFetch(cache, key, producer)`, which implements cache-aside with stale-while-error. Profiles, suggestions and trending all use it, so the rules (and the "never serve stale for a 404" exception) live in one tested place.

**What is dependency injection doing here?**
`createApp({ config, github })` receives its dependencies instead of creating them. In production it gets the real GitHub client; in tests, a fake. That's why tests are fast and deterministic.

**Why no database?**
Nothing needs to persist server-side. GitHub is the source of truth, and recent searches and saved profiles are per-browser so they live in `localStorage`. I'd add a database if I introduced accounts.

**What was the hardest bug?**
Pick a real one you remember. Genuine examples from this project: my autocomplete test caught that it fired a request for the *old* text the moment a user started typing (the debounced value hadn't caught up yet) — fixed by only searching once the debounced text matches the input; on mobile the profile card overflowed the screen because CSS grid `1fr` columns have a hidden minimum width — fixed with `minmax(0, 1fr)`; and a scroll listener that was re-attached on every render in the original code, which I replaced with an `onScroll` handler.

**What would you improve next?**
Redis for the cache, backend pagination for users with more than 100 repos/followers, GitHub's GraphQL API for the real contribution calendar, and an always-on host to remove cold starts.

**Why is the first load slow sometimes?**
The API runs on a free hosting plan that sleeps after about 15 minutes idle. The UI tells the user the server is waking up. (Warm it up before a demo by opening the site once.)

## Be honest about

- The original frontend came from an open-source project (credited in the README). What you can claim as yours: the UI redesign, the new features (insights, activity, repo explorer, compare, saved profiles), the **Express backend**, the tests, CI and deployment setup.
- The backend is intentionally small: a secure proxy + cache. Don't oversell it as a large system; explain the *reasons* behind each piece instead.

## Resume bullets (pick one)

**Short**
> **DevScope – GitHub Analytics (React, Node.js, Express)** · Built a full-stack dashboard with a REST API that proxies GitHub, adding validation, TTL caching with stale-while-error, rate limiting and server-side token handling; React UI with debounced autocomplete, trending discovery, profile-health scoring, repo explorer and radar-chart comparison; 65+ automated tests and CI; deployed on Vercel and Render.

**Detailed**
> - Designed an Express API that aggregates five GitHub endpoints into one response, cutting browser requests from 6 to 2 per search and avoiding quota exhaustion via caching.
> - Hardened the service: input validation, per-IP rate limiting, CORS allow-list, helmet, and token kept server-side.
> - Built a responsive React dashboard (Chart.js, light/dark themes) with debounced username autocomplete, trending-repo discovery, a profile-health score, activity heatmap, repository explorer and a radar-chart developer comparison.
> - Wrote backend and frontend test suites (Node test runner, Vitest, React Testing Library) and a GitHub Actions pipeline.
