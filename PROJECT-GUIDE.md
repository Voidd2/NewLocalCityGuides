# CityWalkStories — project reference

Current operational reference for contributors and AI agents. `TODOLIST.md` is the only current task list; files marked as archives are context, not instructions.

## Product

CityWalkStories helps visitors plan a self-guided day out in Leiden on their phone. Lead with the experience of choosing where to start, exploring the city through stories, playing observation games with children and stopping for breaks. Apply the same positioning to search results and partner listings. See [the product decisions](docs/PRODUCTVISIE.md).

Core promise: **Stand where history happened. See the story come alive.**

Production: `https://citywalkstories.com`

Local redesign based on `cloudflare-deploy`. The current branch contains D1 authentication, guide access checks, optional progress sync and R2 media handlers. Payments remain disabled.

## Technology

- Next.js 16.3.8 App Router and React 19
- TypeScript and Tailwind CSS 4
- `next-intl` with `nl`, `en` and `de`
- MapLibre with OpenFreeMap tiles
- Vitest, ESLint and GitHub Actions
- See [the operator guide](docs/backend-guide.md) for the local configuration and production handover.

Read the relevant bundled Next.js documentation in `node_modules/next/dist/docs/` before changing framework conventions.

## Product routes

- `/[locale]` — homepage
- `/[locale]/sample` — first stop at De Burcht, including its story and optional question, with no account required. Use `?view=story` for the reading view.
- `/[locale]/films` — a free account can watch the welcome film and De Burcht. All other films and their audio guides require paid guide access.
- `/[locale]/photos` — website photography register
- `/[locale]/dashboard` — personal starting point
- `/[locale]/routes` and `/[locale]/routes/[slug]` — route discovery and details
- `/[locale]/locations/[slug]` — member location experience
- `/[locale]/plan` and `/[locale]/map` — walk planner and full map for visitors with guide access
- `/[locale]/my-routes` — saved and custom routes
- `/[locale]/ontdek` — discovery index
- `/[locale]/leiden/places` and `/[locale]/leiden/[entityType]/[slug]` — public previews for De Burcht and selected ticket offers. Other location details require guide access.
- `/[locale]/blog` — public multilingual articles
- `/[locale]/pricing`, `/privacy` and `/terms` — conversion and legal preparation

## Important data boundaries

- `src/data/locations.ts` — location metadata used by the interface
- `src/data/local-spots.ts` — museums, shops, markets, restaurants and events
- `src/data/routes.ts` — curated route definitions and internal ordered location IDs
- `src/data/stories.ts` — full premium stories and voice-over material
- `src/data/public-entities.ts`, `seo-content.ts`, `public-route-seo.ts` — deliberately limited public content
- `src/data/media-manifest.ts` — public editorial status only; no Stream IDs or signed URLs
- `content/affiliate-links.json` — localized product URLs and separate website approval per provider. See [ticket setup](docs/AFFILIATE-LINKS.md).
- `content/ticket-offices.json` — direct tickets and tour reservations by venue and language.
- `messages/nl.json`, `en.json`, `de.json` — interface translations

Session and guide access checks run on the server. Only a verified purchase process should set paid access in production. The development environment uses an isolated D1 database and local R2. The public Git history includes older drafts and recordings.

## Binding content decisions

- Coordinates are never estimated. Use an authoritative source or `null`.
- Do not create AI reconstructions for persecution, resistance or civilian bombing deaths. L014 uses archival material only.
- Avoid unverified superlatives such as “oldest”, “first” and “only”.
- L014 must explain what was done to Leiden's Jewish residents, not only celebrate Cleveringa.
- Unknown or unverified information stays unpublished until verification passes.
- Do not promote competing fish vendors in the Schaapsvishandel route content.
- AI-generated historical visuals must be labelled as impressions.
- Reviews and aggregate ratings may be presented as genuine only when genuine visible reviews exist.

## Implementation rules

- Use `useTranslations()` or server translations for visitor-facing UI and add keys to NL, EN and DE.
- Preserve the seven-item opening-hours order: Monday through Sunday.
- Keep secrets, provider IDs, signed media URLs and payment data out of public data and Git.
- Use `next/image` for interface imagery.
- Run `npm run check` before pushing to `main`.
- Update `TODOLIST.md` and relevant runbooks when completing or deferring work.

## Where to continue

- Active work: `TODOLIST.md`
- Environment handover: `docs/ENVIRONMENT-MATRIX.md`
- Release state: `docs/RELEASE-BASELINE.md`
- GPS and maps: `docs/GPS-ROUTES-AND-MAPS.md`
- Images and sliders: `docs/STORY-IMAGES-AND-SLIDERS.md`
- SEO and public AI access: `docs/SEO-AI-CONTENT-GUIDE.md`
- Video delivery: `docs/VIDEO-PUBLISHING-WORKFLOW.md`
