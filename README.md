# CityWalkStories

[Open the live Leiden guide](https://citywalkstories.com/en/leiden) · [Nederlands](https://citywalkstories.com/nl/leiden) · [Deutsch](https://citywalkstories.com/de/leiden)

CityWalkStories helps visitors plan a self-guided day out in Leiden on their phone. Choose where to start, follow the stories as you walk, try observation challenges with children and pause whenever you like.

The first stop at De Burcht is available without signing in. A free account adds the welcome film and the De Burcht film, including their audio guides. The rest of the walk, map, planner and other films require paid guide access. The server checks D1 sessions and access on each request. Checkout is disabled.

## Start locally

Requirements: Node.js 24 and npm.

```bash
npm ci
npm run dev -- --port 3123 --hostname localhost
```

Open [the guide](http://localhost:3123/nl), [the first stop](http://localhost:3123/nl/sample) or [the film library](http://localhost:3123/nl/films). The same paths work with `/en` and `/de`. See [the local guide and video instructions](docs/backend-guide.md) for private test access and local media setup.

Before committing:

```bash
npm run check
```

The full check runs TypeScript, ESLint, media validation, affiliate validation, tests and a production build.

## Current architecture

- Next.js 16 App Router, React 19 and TypeScript
- Tailwind CSS 4
- `next-intl` for Dutch, English and German
- MapLibre with OpenFreeMap tiles
- static public location and route data
- D1 user accounts, HttpOnly sessions, per-account routes and optional D1 progress sync
- device-only favourites and GPS fixes, opt-in location access and explicit arrival confirmation
- private media from R2 through server access checks with byte-range support
- public SEO summaries separated from premium story data

## Content

See [44 historic places and the route checks](docs/research/leiden-stops.md), [70 local listings](docs/LEIDEN-VENUES.md) and [the website photography register](src/data/place-photography.ts).

- `src/data/locations.ts` — MVP historical locations
- `src/data/local-spots.ts` — museums, markets, businesses and activities
- `src/data/routes.ts` — curated routes
- `src/data/stories.ts` — full member stories; never copy these into public SEO datasets
- `src/data/media-manifest.ts` — public editorial media status, never provider secrets
- [Ticket configuration](docs/AFFILIATE-LINKS.md) — direct booking links, reviewed GetYourGuide and Tiqets destinations and independent commission settings
- `messages/*.json` — interface translations

## Documentation

Read these in order:

1. `PROJECT-GUIDE.md` — product rules and technical map
2. `TODOLIST.md` — the only current task list
3. `docs/ENVIRONMENT-MATRIX.md` — configuration now and in the next phase
4. `docs/RELEASE-BASELINE.md` — stable pre-Cloudflare baseline and known limitations
5. `docs/VIDEO-PUBLISHING-WORKFLOW.md` — media and private delivery workflow
6. `docs/PRE-MEDIA-QA.md` — checks to repeat with final photos and videos

Historical research documents remain useful as evidence, but they are not operational instructions. If an old file conflicts with `PROJECT-GUIDE.md` or `TODOLIST.md`, use the latter two.

## Working rules

- Keep local changes on a separate branch until a release is requested.
- Do not commit `.env` files, access tokens, payment secrets, Stream identifiers or signed playback URLs.
- Never estimate coordinates or invent historical certainty.
- Do not publish fake reviews or Review schema without real visible reviews.
- Do not expose full premium stories, exact paid route execution or private media delivery data through SEO pages or public manifests.
- Use translations for visitor-facing UI in all three languages.

## Integration boundaries

Before sales, configure payment verification and account recovery, check the production schema and set up private storage. Older public Git history contains story drafts, routes and audio. Keep new exclusive material outside public repositories.
