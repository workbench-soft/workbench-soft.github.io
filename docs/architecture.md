# Architecture

The repo serves <https://workbench-soft.com> from GitHub Pages. The site has no server. The build downloads its 2 fonts from Google Fonts, and the site serves them itself.

## Kinetic local persistence

Kinetic is a separate application in `apps/games` with a Cloudflare room backend.
An explicit local project route uses an IndexedDB command adapter instead of a room connection.
The same validated edit rules and physics engine run in both paths.
The browser imports the local physics module only when a local project opens.

The project database atomically commits each design with bounded revision history.
The same database owns replay checkpoints, so deleting a project removes its run in the same transaction.
Checkpoint writes check the project revision and the previous checkpoint stamp.
A stale tab cannot replace a newer saved design or run.
Separate personal-progress and campaign-notebook stores retain their existing formats.
A durable import journal and a cross-tab lock coordinate progress transfers and deletion.

The build produces an offline worker and a matching page identifier.
The worker caches only static application files with credentials omitted.
Cache installation and repair reject pages from another build.
API responses and private-room state remain outside the offline cache.

See the [local persistence guide](../apps/games/docs/kinetic-local-projects.md) for limits and recovery behavior.

## Paint editor

The `/paint/` route uses `src/paint/editor` and a generated `public/paint/editor-engine.js` bundle. The native modal path opens synchronously. Only the optional floating Inpaint fallback loads `public/paint/modules/inpaint-popover.js`, and only after that mode is requested. Closing during the load invalidates its pending callback; a failed optional load falls back to the native modal. `src/paint/engine-bundle.test.ts` enforces the 90,000-byte gzip budget and excludes the optional drag adapter from the startup bundle.

## Parts

| Part            | Folder                      | Built by            |
| --------------- | --------------------------- | ------------------- |
| Home page       | `src/`                      | Astro, into `dist/` |
| Memories site   | `memories-mobile/`          | Jekyll              |
| Shuttrix pages  | `shuttrix/`                 | Jekyll              |
| Sky Altar pages | `skyaltar/`                 | Jekyll              |
| Tripforge pages | `tripforge/`                | Jekyll              |
| Lumiere pages   | `lumiere/`                  | Jekyll              |
| Memoire pages   | `memoire/`                  | Jekyll              |
| Foldwell pages  | `foldwell/`                 | Jekyll              |
| Langflip page   | `langflip/`                 | copied as is        |
| Astrology pages | `src/content/astrology/`    | Astro, into `dist/` |
| Root files      | `app-ads.txt`, `robots.txt` | copied as is        |

```mermaid
flowchart LR
  data["src/data<br/>projects, services, steps"] --> i18n["src/i18n<br/>a catalog per language"]
  i18n --> components["src/components"]
  components --> pages["src/pages/[...lang].astro<br/>/ and /code/"]
  scripts["src/scripts/field.ts<br/>WebGL2 shader"] --> components
  pages --> astro["astro build"] --> dist["dist/"]
  jekyll["memories-mobile/, shuttrix/, skyaltar/, tripforge/, lumiere/, memoire/, foldwell/"] --> jb["Jekyll build"] --> site["_site/"]
  dist --> site
  root["langflip/, app-ads.txt, robots.txt"] --> site
  site --> pages_["GitHub Pages"]
```

## Home page

- **Data** `src/data/projects.json` holds each project with its features in groups; `src/data/projects.ts` provides its typed loader. `src/data/studio.ts` holds the services, the process steps, the stack and the email. Both hold the English text.
- **Architecture** `src/data/architecture/<id>/<lang>.json` holds static architecture for migrated projects, with a typed `.ts` loader per language. Older projects retain their `.ts` data until migrated: the parts, the data flow, the links, the `design` lists (scale, data, interfaces, reliability, security, performance, operations, trade-offs) and a line per feature keyed by its English name. `index.ts` loads them with `import.meta.glob`, `Architecture.astro` draws the block, and `architecture.test.ts` checks each file against the project catalog and English.
- **Agent context catalog** existing Agent Skills and Archon projects use the same static feature order in all nine languages. The private-skills panel describes local rules without publishing private files. Catalog and architecture tests enforce parity.
- **Languages** Astro's i18n routing builds `src/pages/[...lang].astro` once per language: English at `/`, the others at `/<code>/`. Each component reads `Astro.currentLocale` and takes its text from `src/i18n/`.
  - **Catalogs** `en.ts` holds the English UI text. `ru.ts`, `de.ts` and the others hold the UI text plus the services, steps and projects, matched by project id and feature order.
  - **Helpers** `src/i18n/index.ts` merges a catalog into the data: `projectsIn`, `servicesIn`, `stepsIn` and `ui`.
  - **Test** `catalogs.test.ts` compares each catalog with English: keys, list lengths, `{placeholders}` and empty strings.
  - **SEO** `Base.astro` writes `<html lang>`, `hreflang` alternates and `og:locale`. `@astrojs/sitemap` writes `sitemap-index.xml` with the same alternates.
- **Components** one Astro file per block: `Nav`, `Hero`, `Marquee`, `Services`, `Projects` with `ProjectPanel`, `Process`, `Engineering`, `Contact` and `Palette`. Engineering renders the metrics and technology catalog at build time. The catalog joins shared technology names, alternatives and project references with locale-specific explanations.
- **Dependency index** Engineering reads a dated package snapshot in `src/data/engineering/dependencies/manifest-index.json`. It lists names from available npm, Cargo, Gradle, Python, Swift and .NET declarations. Project IDs match the names in the localized project list. `technology-links.json` beside it lists, per catalog entry, the packages that the entry explains. A test fails on a package without an entry, unless `unexplained.json` lists it with a reason in `specs/engineering.md`.
- **Scripts** each component bundles its own TypeScript. `field.ts` draws the hero terrain. The palette builds its index from the rendered panels, so it finds what the page shows.
- **Styles** `src/styles/global.css` holds the colours, buttons and the reveal. Each component keeps its own scoped styles.
- **Counts** the hero counts come from the data at build time, so the HTML holds them before any script runs. The lines of code come from `src/data/code-stats.json`.
- **Code count** `scripts/code-stats/` lists the org repos through the GitHub GraphQL API, clones each one shallow and sparse, counts lines per language and parses functions, types and tests with ast-grep. `pages.yml` runs it before each build and each night, and git keeps no copy of the JSON. [specs/engineering.md](../specs/engineering.md) has the rules.

## A visit

```mermaid
sequenceDiagram
  participant B as Browser
  participant P as GitHub Pages
  B->>P: GET /
  P-->>B: index.html, CSS, scripts, fonts
  B->>B: WebGL2 shader draws the hero
  B->>B: scroll timelines reveal the blocks
```

## Deploy

1. A push to `main` starts [pages.yml](../.github/workflows/pages.yml). A published `property-trends-web-*` release
   starts it again on `main`, since the `github-pages` environment deploys only from `main`.
2. mise installs node and pnpm from `mise.toml`, then pnpm installs the packages.
3. `mise run lint`, `mise run test` and `mise run check` check the code, then `mise run build` writes `dist/`.
4. Jekyll builds the Memories site into `_site/memories-mobile` the Shuttrix privacy policy into `_site/shuttrix` the Sky Altar privacy policy into `_site/skyaltar` the Tripforge privacy policy into `_site/tripforge` the Lumiere Player privacy policy into `_site/lumiere` and the Memoire privacy policy into `_site/memoire`.
5. The job copies `dist/`, `langflip/` and the root files into `_site/` and publishes it, unless `main` moved on to a newer commit.

A pull request runs steps 2 to 4 and the copy, then stops before the publish.

## Domain

- **Name** `workbench-soft.com`, bought at Cloudflare Registrar. Its DNS sits on Cloudflare.
- **Records** the apex holds the 4 GitHub Pages `A` and `AAAA` addresses, and `www` is a `CNAME` to `workbench-soft.github.io`. Both are DNS only, so GitHub issues the certificate.
- **Pages setting** the repo's Pages settings hold the custom domain with Enforce HTTPS on. `pages.yml` deploys an artifact, so a `CNAME` file would do nothing.
- **Redirects** GitHub sends `www` and each `workbench-soft.github.io/<path>` to the same path on `https://workbench-soft.com` with a 301.

## The apps beside the site

The games Worker owns `games.workbench-soft.com` as a Cloudflare custom domain. The apex stays on GitHub Pages.

```mermaid
flowchart LR
  B[Browser] -- workbench-soft.com --> P[GitHub Pages<br/>this site]
  B -- games.workbench-soft.com --> G[Games Worker<br/>apps/games]
```

- **Apart** each app in `apps/` has its own packages, checks and deploy in the [Games workflow](../.github/workflows/games.yml). This site's build leaves `apps/` out.
- **Games** [apps/games/docs/architecture.md](../apps/games/docs/architecture.md) describes the rooms and the games.

## Decisions

Each choice below names what the repo picked, what it costs and what lost. The most expensive to undo comes first. The games keep their own decisions in [apps/games/docs/architecture.md](../apps/games/docs/architecture.md#decisions).

### App releases: in this public repo

- **Picked** each app's CI publishes its APKs and installers on this repo's releases page. The tag starts with the repo name, such as `tickalot-v2025.10.28.3`.
- **Why** the code repos are private. The apps installed from an APK read the release list through the GitHub API, which needs no token for a public repo.
- **Trade-off** each app repo needs the `RELEASES_TOKEN` secret, a fine-grained token with write access here. The releases of every app share one list.
- **Rejected**
  - **Releases in each private repo** a visitor couldn't download them, and each updater would need a token.
- **Cost to undo** high. Each app's release job and in-app updater point at this repo.

### Hosting: GitHub Pages

- **Picked** `pages.yml` publishes `_site/` to <https://workbench-soft.com>.
- **Why** the org stack puts a static site on GitHub Pages. The repo is public, so Pages costs nothing, and the site needs no server.
- **Trade-off** Pages runs no code and sends no custom headers. The games run on their own Worker, see below.
- **Rejected**
  - **Cloudflare Workers static assets** the org host for apps with a backend. No source records why the site stayed off it. Pages needs no account token in CI.
- **Cost to undo** medium. The deploy job, the domain and the links in each app's Play listing would move.

### Domain: workbench-soft.com with DNS only records

- **Picked** the apex points at GitHub Pages through grey cloud records on Cloudflare DNS.
- **Why** the Google Play payments profile and the store listings want the studio's own domain. GitHub Pages issues the certificate and does the `www` and `github.io` redirects at no cost.
- **Trade-off** Cloudflare caches nothing and adds no headers, since the proxy is off. An `app-ads.txt` crawler may refuse the cross domain redirect from `github.io`, so each Play listing has to name the new domain.
- **Rejected**
  - **Cloudflare proxy on** GitHub can't issue or renew its certificate behind the proxy, and the SSL mode would need care to avoid a redirect loop.
  - **Stay on workbench-soft.github.io** a `github.io` name reads as a hobby page on a payments profile.
- **Cost to undo** low. Removing the domain in the Pages settings brings back `workbench-soft.github.io`.

### Apps: a subdomain each

- **Picked** the games Worker owns `games.workbench-soft.com`. Cloudflare makes its record and certificate on deploy.
- **Why** the games need a Worker and Durable Objects, while the public site stays on Pages with DNS only records.
- **Trade-off** the games sit on another host, so their pages keep the `/games` base and read `games.workbench-soft.com/games/`.
- **Rejected**
  - **The edge Worker in `apps/edge` on the apex** it needs the Cloudflare proxy in front of Pages, which the domain decision above rejects. Its code stays, undeployed.
  - **workbenchsoft.com** its DNS sits on Bluehost, and it serves no site.
  - **One app for the whole domain** the public site and the games would share one build and one deploy.
  - **Move the whole site to Cloudflare** no source records why it lost. The site then leaves the free Pages host it already has.
- **Cost to undo** low. The route sits in `apps/games/wrangler.jsonc`.

### Home page: Astro static pages

- **Picked** Astro 7 and TypeScript build the home page into static HTML in `dist/`, with small scripts per component.
- **Why** the org stack builds a static site with Astro. Search engines read the text without the scripts, and the hero counts sit in the HTML before any script runs.
- **Trade-off** the repo holds 2 site builders, since the Memories site stays on Jekyll.
- **Rejected**
  - **One hand-written `index.html`** the first version, a plain list of links. The portfolio page needed data, components and 9 languages.
  - **A React app that renders in the browser** search engines and visitors without scripts would see an empty page.
- **Cost to undo** medium. Each component and the i18n routing would move.

### Languages: Astro i18n routing with typed catalogs

- **Picked** Astro's built-in i18n routing with `prefixDefaultLocale: false`. `src/pages/[...lang].astro` builds all 9 languages through the `src/i18n/` typed loaders. Non-English catalog data is stored as JSON.
- **Why** each Workbench Soft app ships in 9 languages, and the studio page should reach the same people. A page per language gets its own `hreflang` alternate in the sitemap.
- **Trade-off** each new string goes into 9 catalogs. A Vitest test checks they hold the same keys and counts.
- **Rejected**
  - **i18next with react-i18next** the org pick for TypeScript apps. No source records why it lost. The page has no React, and Astro writes a static page per language with no library in the browser.
  - **One URL that switches language in the browser** search engines would index one language only.
- **Cost to undo** medium. Every component reads its text from the catalogs.

### Sky Altar astrology: Markdown in an Astro content collection

- **Picked** an Astro content collection, `src/content/astrology/<lang>/<group>/<slug>.md`, built by `src/pages/skyaltar/astrology/` and `src/pages/[lang]/skyaltar/astrology/` through `src/astrology/ArticlePage.astro`.
- **Why** the articles need the site's 9 language routing, `hreflang` alternates and the sitemap, which the Astro build already has. Markdown keeps each article a plain file a translator can edit. Links inside an article are relative, `../../signs/leo/`, so the same text works under each language prefix.
- **Trade-off** about 800 Markdown files. A Vitest test checks that each language holds each article and that each English article has 500 words or more.
- **Rejected**
  - **Jekyll beside `skyaltar/privacy-policy.md`** Jekyll in this repo has no language routing or shared layout with the Astro site.
  - **Articles in the TypeScript catalogs** long prose in TypeScript strings is hard to edit and to review.
- **Cost to undo** low. The Markdown files move to any static builder.

### Memories site: Jekyll as before

- **Picked** `memories-mobile/` keeps its Jekyll build, and `pages.yml` copies the Astro output beside it.
- **Why** the Memories pages came first and work as they are. GitHub Pages builds Jekyll on its own.
- **Trade-off** CI runs Ruby for Jekyll next to Node for Astro.
- **Rejected**
  - **Port the Memories pages to Astro** no source records why it waits. The move gives the visitor the same pages.
- **Cost to undo** low. The Memories site is one folder with its own `_config.yml`.

### Page content: typed data modules

- **Picked** `src/data/projects.ts` and `src/data/studio.ts` hold each project, service and step. The components and the search palette read them.
- **Why** the hero counts, the project panels and the search index all come from one source at build time.
- **Trade-off** a text edit is a code change and a deploy.
- **Rejected**
  - **A headless CMS** the site calls no outside service for its content at run time.
- **Cost to undo** low. The data sits in 2 files.
