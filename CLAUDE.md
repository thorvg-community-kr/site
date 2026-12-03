# CLAUDE.md

Guidelines for agents and contributors working in this repository.

## Product Principles

- This site is the official hub for **ThorVG Korea Community** (`ThorVG 대한민국 개발자 커뮤니티`), providing a technical Wiki, community Blog, open-source Issues mirror, Project playground/showcase, and OSSCA 2026 Archive.
- User-facing UI copy is written in Korean. Technical identifiers (code, paths, API names, status values, proper nouns) remain in their original form.
- Documentation (`CLAUDE.md`, `DESIGN.md`) and code comments are written in English.
- Avoid decorative eyebrows, verbose filler blurbs, and em-dashes in UI templates and chrome.
- Visual guidelines are defined in `DESIGN.md`; live design tokens live in `src/styles/global.css`.
- The default theme is light. User preference (`light` or `dark`) is stored in `localStorage` under `tvg-community-theme` (with `ossca-thorvg-theme` fallback for backward compatibility). Dark mode is applied only when the stored value is strictly `dark`; missing or invalid values fall back to light rather than auto-matching OS preference.

## Routes and Data Contracts

- `/`: Blender DevTalk-style two-column layout (`Category` on the left, chronological `Latest` stream on the right) with a concise top intro and write CTA. Do not mount the contribution dashboard here.
- `/wiki/` and `/wiki/[...slug]`: Technical docs from `src/content/wiki/` organized into 4 sections (`engine`, `cpu-engine`, `case-studies`, `guides`) and subgroups in a 3-column Obsidian/Quartz layout (persistent left `Explorer`, center MOC/article, right `TOC` and `Backlinks`; no Graph View). Wiki pages use scoped Astro `ClientRouter` with `transition:persist="wiki-explorer"` so navigating across docs does not reload or reset the sidebar.
- `/blog/` and `/blog/[...slug]`: Community posts from `src/content/blog/` and synced GitHub Discussions (`Blog` category, excluding assignment-tagged posts) rendered as a hairline-separated feed with search, category filtering, hover-play Lottie previews, optimized local thumbnails, and 12-item pagination.
- `/issues/` and `/issues/[number]`: Open issues synced to `src/data/live-issues.json` (with `src/data/issues.csv` fallback) filtered by search and repository. Selecting `thorvg/thorvg` reveals difficulty badges, sorting, and AI review pages generated from `ai-review-issue/core/*.md`.
- `/project/`: Integrated Project studio combining interactive tools (LottiePlayer, Viewer, WebCanvas) and Hackathon/Gamejam entries from `src/data/live-hackathon.json`.
- `/archive/`: Unified OSSCA 2026 page ordered `schedule` (`#schedule`) -> `contribution dashboard` (`#contributions`) -> `assignments` (`#assignments`) -> `Core mentoring` (`#core-mentoring`).
- `/thorvg/`: Curated official links, community resources, and the client-side Lottie Diff comparison tool.
- Legacy routes (`/assignments/`, `/schedule/`, `/playground/`, `/archive/assignments/`, `/archive/schedule/`, `/archive/core-mentoring/`, `/blog/mentoring/...`) are preserved as static redirects.

## Internal Paths and GitHub Pages

- Always prefix internal links and static assets with `import.meta.env.BASE_URL`. Never hardcode root-relative paths like `/issues`.
- `astro.config.mjs` normalizes `BASE_PATH` to `/` or `/<segment>/`.
- Static content media is copied and served under `blog-assets/`, `wiki-assets/`, and `archive-assets/` by `src/lib/blog-media-assets.js` and resolved uniformly (both standalone and inline/table Markdown images) by `src/lib/remark-lottie-images.js`.

## External Execution Boundaries

- The local Lottie sample lives at `public/lottie/thorvg-sample.json` (static monochrome black mark).
- Keep the pinned Lottie web component version and SRI hash: `https://unpkg.com/@thorvg/lottie-player@1.0.9/dist/lottie-player.js`.
- Never remove `sandbox`, `referrerpolicy`, source links, or new-window indicators on embedded iframes.
- External links must include `target="_blank"`, `rel="noopener noreferrer"`, and accessible new-window labels.

## Source Boundaries

- Wiki content: `src/content/wiki/**/*.{md,mdx}`; tree/graph helpers: `src/lib/wiki.js`
- Blog content: `src/content/blog/**/*.{md,mdx}`; schemas: `src/content.config.ts`
- Archive content: `src/content/archive/**/*.{md,mdx}`, `src/data/schedule.ts`, `src/data/core-contributions.json`
- Issue data: `src/data/live-issues.json`, `src/data/issues.csv`, `ai-review-issue/core/*.md`
- Sync scripts (read-only GitHub API with rate-limit pacing, retry, and snapshot fallback): `scripts/sync-*.mjs`
- Shared layouts and components: `src/layouts/`, `src/components/`; visual tokens: `src/styles/global.css`

## Verification

Run these checks before completing changes:

```bash
npm run check
npm test
BASE_PATH=/site npm test
npm run build
```

`npm test` runs the production build and all contract tests in `tests/*.test.mjs`. Always finish with a root (`BASE_PATH` unset) `npm run build` when using local `npm run preview`.
