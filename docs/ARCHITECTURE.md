# Architecture

## Big picture

```mermaid
flowchart LR
    U[User's browser<br/>React app] -->|"1 request: GET /api/users/:name/profile"| A[Express API]
    A -->|"5 calls: user, repos, followers,<br/>following, events"| G[(GitHub REST API)]
    A --- C[(In-memory<br/>TTL cache)]
```

### One search, step by step

```mermaid
sequenceDiagram
    participant B as Browser
    participant API as Express API
    participant C as Cache
    participant GH as GitHub

    B->>API: GET /api/users/octocat/profile
    API->>API: validate username, rate-limit, CORS check
    API->>C: lookup "octocat"
    alt fresh entry (< 5 min)
        C-->>API: cached profile
        API-->>B: 200 JSON  (X-Cache: HIT)
    else miss
        API->>GH: GET /users/octocat
        GH-->>API: user (or 404 / rate limit -> mapped error)
        par in parallel
            API->>GH: repos
            API->>GH: followers
            API->>GH: following
            API->>GH: events
        end
        API->>API: trim fields, mark partial if optional calls failed
        API->>C: store
        API-->>B: 200 JSON  (X-Cache: MISS)
    end
```

## Responsibilities

| Layer | Owns | Does **not** do |
|---|---|---|
| **Frontend** (`frontend/`) | UI, charts, theme, app state, derived analytics (totals, language counts, insights, heatmap) | Talk to GitHub, hold secrets |
| **Backend** (`backend/`) | Talking to GitHub, secret token, validation, caching, rate limiting, CORS, error normalisation, trimming payloads | Render anything, store users or passwords |

## Backend design

```
server.js  ->  app.js  ->  routes/  ->  services/  ->  GitHub
 (listen)     (middleware)  (HTTP)      (logic)         (network)
```

- **`createApp({ config, github })`** is a factory. Dependencies are injected, so tests pass a fake GitHub client and never touch the network.
- **`githubClient.js`** is the only file that knows GitHub's URLs, headers and the token. It converts GitHub's responses into our own errors (`404 not_found`, `429 rate_limited`, `502 upstream_error`, `502 upstream_unreachable`) and has an 8-second timeout.
- **`profileService.js`** builds the combined profile. Repos are *essential* (failure = error). Followers, following and events are *optional* (failure = empty list and `meta.partial = true`), using `Promise.allSettled`.
- **`discoverService.js`** powers username autocomplete and trending repos on top of GitHub's **Search API**, which has the tightest rate limit (10 requests/min unauthenticated, 30 with a token). So both features use their own, longer-lived caches (10 min and 1 hour) and the same stale-while-error behaviour.
- **`cachedFetch(cache, key, producer)`** is the one shared helper for "cache-aside + stale-while-error" (`HIT` / `MISS` / `STALE`). Profile, suggestions and trending all use it, so the caching rules live in exactly one place.
- **`TtlCache`** keeps entries for 5 minutes (configurable), caps at 200 entries, and exposes `getStale()` for stale-while-error.
- **`errorHandler.js`** guarantees one error format: `{ "error": { "code", "message" } }`.

### Security and reliability decisions

| Concern | What we did | Why |
|---|---|---|
| Token exposure | GitHub token only in backend env, sent as an `Authorization` header | Anything in a React env var is public in the browser bundle |
| Abuse / quota | `express-rate-limit` per IP + response caching | One visitor can't burn the shared GitHub quota |
| Bad input | Username validated with GitHub's own rules before any outbound call | Prevents junk/path-injection requests and wasted quota |
| Cross-origin | CORS allow-list from `CORS_ORIGIN` | Only our frontend may call the API from a browser |
| Headers | `helmet`, `x-powered-by` disabled | Standard hardening |
| Data minimisation | Only fields the UI needs are forwarded (tested) | Smaller payloads, no accidental leakage |
| GitHub outage / limit | Serve stale cache (except for 404) | An old answer beats an error page |

### Autocomplete and trending flow

```mermaid
sequenceDiagram
    participant U as User typing
    participant FE as Search component
    participant API as Express API
    participant GH as GitHub Search API
    U->>FE: types "oct" (each keystroke)
    FE->>FE: wait 350 ms of silence (debounce)
    FE->>API: GET /api/search/users?q=oct
    API->>API: validate (2-39 chars, a-z 0-9 -)
    API->>GH: search users (only on cache MISS)
    GH-->>API: matches
    API-->>FE: 6 trimmed suggestions
    FE->>FE: ignore the response if the user already typed more
```

## Frontend design

- **`services/api.js`** is the single place that calls the backend. Components never use axios directly.
- **State:** `GithubContext` fetches data and dispatches actions; `GithubReducer` is a pure function (easy to unit-test). Recent searches and saved profiles persist in `localStorage`.
- **Search autocomplete** waits 350 ms after the last keystroke (`useDebouncedValue`), only fires once the debounced text matches what is in the box, and ignores out-of-order responses. It is an ARIA combobox with keyboard support. Failures are silent because suggestions are a nicety.
- **Profile health** (`utils/health.js`) is a pure function: 15 weighted checks that add up to 100, returning the score, a grade and the highest-value tips. It is a heuristic, not an official GitHub metric.
- **Derived data** (totals, language counts, insights, heatmap) is computed in pure functions in `utils/` and `GithubReducer`, covered by unit tests.
- **Presentation:** one CSS design system with variables; the dark theme only swaps the variables. Charts re-read theme colours when the theme changes.
- **Resilience:** an error boundary around the dashboard; friendly messages per failure type; a "server is waking up" hint if the first request is slow.

## Known limitations (and what I'd do next)

| Limitation | Improvement |
|---|---|
| Cache is in memory: it is per server instance and cleared on restart/sleep | Move it to Redis if the API runs on several instances |
| Free hosting sleeps after ~15 min idle (cold start ~1 min) | Paid always-on instance, or a scheduled health ping |
| Only the first 100 repos / followers / following and latest 100 events are loaded | Paginate on the backend |
| Search API limits are low (10/min without a token) | Add a `GITHUB_TOKEN`, and rely on the caches; suggestions fail silently if limited |
| Heatmap is built from public events, not the real contribution calendar | Use GitHub's GraphQL API (needs a token) |
| No user accounts | Add GitHub OAuth if per-user features (private repos, saved lists in a DB) are needed |
