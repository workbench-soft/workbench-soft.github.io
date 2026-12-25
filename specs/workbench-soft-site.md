# The Workbench Soft site, the Memories site and the Media Organizer installer

## What it does for the person

The studio needed one public site for its apps and their installers.

## User flows

- **Visit** the Workbench Soft and Memories pages.
- **Install** Media Organizer from this repo.

## How it works: modules, files, data

Each entry below names the files it changed.

## Limits

None written down yet.

## Changes

### 2026-12-06 Contextual continuation in the private tools catalog

- **Why** Pinatel now continues the requested task with relevant quality criteria and supports marked recurring cycles. The private app description still describes literal Continue.
- **Changes** update `apps/private/src/apps/chatgpt-auto-continue.ts` in all nine locales. Explain that scheduled cycles can resume in the same chat after verified new work, with existing stop and service limits intact. Do not publish private conversation identifiers.
- **Checks** verify the translated catalog and site build; publish through the existing gated site process.

### 2026-12-06 Continuous improvement in the studio catalog

- **Why** describe the eight scheduled audit directions and the delivery priorities without publishing private findings or identifiers.
- **Project** add Continuous improvement to the existing internal Agent Skills panel, with matching descriptions and architecture details in all nine site languages.
- **Flow** finish unclaimed pull requests and missing specification requirements before auditing completed features. Refresh main, review the updated change and verify checks and release.
- **Checks** run catalog and architecture parity tests, lint, build and live site verification. Keep the project ID and kind unchanged.
- **Scope** existing shared changelog changes remain with their active owner; this spec and the feature documentation record the catalog change.

### 2026-12-05 Agent context in the existing studio projects

- **Why** the shared instruction setup adds context discovery and an Archon task. The existing project descriptions need the same scope.
- **Agent Skills** add Context discovery and describe the context-only installer. Local setup keeps account and project configuration separate.
- **Archon** add Agent context for its read-only source check, context-only activation and New task option.
- **Private skills** update the existing Workflow rules description with OpenCode and scoped skill metadata. Public text contains no private rule contents.
- **Changes** update `src/data/projects.ts` and its 8 translated catalogs. Add the new feature keys to the Agent Skills and Archon architecture records in all 9 languages.
- **Checks** run existing catalog and architecture parity tests, focused formatting and lint, and the relevant TypeScript checks. Compare the two new feature names with their source documentation.
- **Scope** keep the current project IDs and kinds. The companion adds no app listing or application behavior. Claimed root docs and `CHANGELOG.md` stay with their current owners; this spec records the metadata change.

### 2026-11-24 SongCatcher: the ShazamKit path

- **Why** `wake-share` PR 20 (`a824f01`) adds Apple's ShazamKit as the legal path for a paid Google Play release. The site still names only the private Shazam endpoint.
- **What the visitor gets** the Song recognition line says a build with ShazamKit and an Apple developer token asks the official ShazamKit catalog, in all 9 languages.
- **Architecture** a `Recognizer.kt` part, a ShazamKit link, a ShazamKit line in the Song recognition feature, the token script and `mise run songcatcher:kit` in operations, and the ShazamKit choice in trade-offs.
- **Changes**
  - **`src/data/projects.ts`** the English Song recognition text.
  - **`src/i18n/`** the same line in the 8 other catalogs.
  - **`src/data/architecture/songcatcher/`** the lines above, in 9 languages.
- **Docs** `CHANGELOG.md`.

### 2026-11-23 SongCatcher in apps

- **Why** SongCatcher merged in `wake-share`, and each heading of its `docs/features.md` needs a line on the site.
- **What the visitor gets** a SongCatcher panel after ServoHop in Apps, in all 9 languages. One group covers the catch: wake by voice, song recognition, Liked Songs in Spotify and Lumiere, the spoken answer, offline catches, caught songs and languages. A second group covers the shared microphone and the wake engine.
- **Private** `wake-share` is private, so the panel carries no Source link. The APK comes from CI artifacts, so it links no download.
- **Changes**
  - **`src/data/projects.ts`** the `songcatcher` entry, kind `app`, with `repo` set to `wake-share`.
  - **`src/data/architecture/songcatcher/`** how the app is built, in 9 languages.
  - **`src/i18n/`** the SongCatcher text in the 8 other catalogs.
- **Docs** `CHANGELOG.md`.

### 2026-12-26 Консенсус акций in clients

- **Why** the owner asked for the stock consensus bot among the client programs.
- **What the visitor gets** a panel after МедПоиск in Development for clients, in all 9 languages, with a link to the bot. The Clients menu holds the same link.
- **Private** the code sits in the private `stock-consensus` repo, so the panel has no Source link. The text names no client.
- **Limit** the bot answers only invited people, and the panel says so.
- **Changes** `src/data/projects.json`, `src/data/architecture/stock-consensus/`, `src/i18n/`, `src/data/studio.ts` and the Engineering catalog.
- **Docs** `CHANGELOG.md`.

### 2026-11-23 МедПоиск in clients

- **Why** the owner wants МедПоиск, a private Android app made for a client, shown the same way as Aspiration Style.
- **What the visitor gets** a МедПоиск panel after Aspiration Style in Development for clients, in all 9 languages: price search over АптекаМос, Мегаптека, Wildberries and Ozon, Moscow okrugs, site checks, the shopping list, distributor portals, languages and updates.
- **Private** the code sits in the private `medpoisk` repo, so the panel carries no open source mark and no Source link. The text calls the client a buyer for a Moscow medical organisation and names no person or company.
- **No download** the panel links no APK. The releases stay in this repo as `medpoisk-v*` for the buyer's phone, and the app catalog skips clients.
- **Changes**
  - **`src/data/projects.ts`** the `medpoisk` entry, kind `client`.
  - **`src/data/architecture/medpoisk/`** how the app is built, in 9 languages.
  - **`src/i18n/`** the МедПоиск text in the 8 other catalogs.
- **Docs** `CHANGELOG.md`.

### 2026-11-20 Baristep coffee guide

- **Why** the released coffee guide has no studio project page.
- **Content** add Baristep in all 9 languages, with its coffee guide and Android updates. Describe the circle and heart clips only; the remaining scenes use painted pictures. Name the cup angle and jug height guidance.
- **Architecture** add matching translated architecture records from the app's docs. Expo shares the UI across Android, iOS and web, while GitHub APK updates run on Android only.
- **Docs** update the README and changelog. Run catalog tests, lint, type checks and a static build, then deploy and verify the live HTML through HTTP.
- **Limit** this change publishes the studio page, not a hosted Baristep web app.

### 2025-10-28 The Workbench Soft site, the Memories site and the Media Organizer installer

Done on 2025-10-28, before the history was reset to one commit. The old commits sit under `refs/backup/main` in the local backup mirror of `workbench-soft.github.io`.

#### Why

The studio needed one public site for its apps and their installers.

#### User flows it touches

- **Visit** the Workbench Soft and Memories pages.
- **Install** Media Organizer from this repo.

#### Changes

- **`.github/workflows/pages.yml`** new.
- **`app-ads.txt`** new.
- **`index.html`** new.
- **`memories-mobile/_config.yml`** new.
- **`memories-mobile/_includes/analytics.html`** new.
- **`memories-mobile/_layouts/default.html`** new.
- **`memories-mobile/_layouts/guide.html`** new.
- **`memories-mobile/about.md`** new.
- **`memories-mobile/assets/apple-touch-icon.png`** new.
- **`memories-mobile/assets/archive.jpg`** new.
- **Other files** 22 more.

#### Steps, in commit order

1. Publish the Workbench Soft site and the Memories site (2d2ec63, 2025-10-28)
2. Install Media Organizer from this repo (5da5f58, 2025-10-28)

#### Docs to update

- `README.md`

#### 2026-10-30 Langflip page

- **Why** Langflip needs a public page with the download, so people can find it and get `langflip.exe`.
- **Changes**
  - **`langflip/index.html`** new: what Langflip does, the download link, the keys, privacy, the systems it runs on. In Russian, for the people who type in both layouts.
  - **`index.html`** a Langflip line in the app list.
  - **`.github/workflows/pages.yml`** copies `langflip/` into the site.
  - **`README.md`** a Langflip section.
- **Limits** the download link opens the releases filtered to Langflip. It lists nothing until the first Langflip release.

#### 2026-10-30 Portfolio home page

- **Why** the home page was a plain list of links. Workbench Soft plans to take custom development work, so the home page becomes its business card: each project with each of its features, and what the studio builds for clients. The page shows no ads.
- **What the visitor gets**
  - **Hero** the studio name, what it builds, and counts of projects, features and platforms.
  - **Services** the kinds of work a client can order: mobile, web, desktop, maps and voice, launch, tooling.
  - **Projects** a panel per project: what it does, platforms, stack, links and the full feature list. Chips filter by apps, developer tools and archive.
  - **Process** how a project goes from a spec to a release.
  - **Contact** the email, with a button that starts a letter.
  - **Quick jump** `Ctrl+K` or `/` opens a search over projects and features.
- **Stack** Astro 7 and TypeScript build the page into static HTML with small scripts. Search engines read the text without the scripts.
  - **Hero** a WebGL2 shader draws a glowing grid terrain. Without WebGL2 a CSS gradient stays.
  - **CSS** scroll-driven animations for the reveal and the progress bar, `@starting-style` for the filter, container queries for the project panels, `@property` for the button glow. Browsers without scroll timelines get an observer.
  - **Data** each project, service and step sits in typed modules under `src/data/`. The hero counts come from that data at build time.
- **Changes**
  - **`src/`** new: the Astro page, its components, scripts and data.
  - **`index.html`** removed. Astro writes it into `dist/`.
  - **`mise.toml`**, **`package.json`**, **`astro.config.mjs`**, **`tsconfig.json`** new: node 24, pnpm 12, and the tasks `dev`, `check`, `build` and `preview`.
  - **`.github/workflows/pages.yml`** installs the tools through mise, runs `check` and `build`, then copies `dist/` into the site.
  - **`docs/features.md`**, **`docs/user-flows.md`**, **`docs/architecture.md`** new.
  - **`README.md`** describes the home page and how to run it.
  - **`CHANGELOG.md`** an entry.
- **Content** each project's text comes from its repo: `docs/features.md` and the README. The `project-architecture` repo stays off the page, since it holds work done for an employer. Internal helpers (`memories-demo-webdav`, `speedcameralocationscraper`) stay off too.
- **Limits** English only. Links go to the public sites and the releases page, since the code repos are private. Motion stops under `prefers-reduced-motion`.

#### 2026-10-31 A site icon from the icons skill

- **Why** the favicon was the letters `WS` in a font the browser may lack,
  and each tool with a UI now gets its icon from the `icon-styles` skill.
- **Pick** `08-gradient-mesh`: a white wrench and hammer crossed on a violet
  to pink tile. It was drawn for the launcher, which kept its own arch icon,
  so the brand site takes it. All 10 drafts sit in `design/icons/2026-10-31`.
- **Changes** `public/favicon.svg`, `public/favicon.ico` and
  `public/apple-touch-icon.png`, linked from `src/layouts/Base.astro`.
- **Docs** `CHANGELOG.md`.

#### 2026-10-31 The home page in 9 languages

- **Why** each Workbench Soft app ships in 9 languages, and the studio page
  should reach the same people: English, Russian, German, French, Spanish,
  Chinese (Simplified), Japanese, Korean and Norwegian Bokmål.
- **What the visitor gets**
  - **Own language** `/` stays English. The other languages sit under
    `/<code>/`: `/ru/`, `/de/`, `/fr/`, `/es/`, `/zh/`, `/ja/`, `/ko/`, `/nb/`.
  - **Picker** a language menu in the header lists each language in its own
    name, such as Deutsch or 日本語. It is a list of plain links, so it works
    without scripts.
  - **Everything translated** headings, buttons, the footer, the search
    palette, page titles, meta descriptions, and each project's tagline,
    lede, link labels and features.
- **How it works**
  - **Routing** Astro's built-in i18n routing, `prefixDefaultLocale: false`.
    One page file `src/pages/[...lang].astro` builds all 9.
  - **Catalogs** `src/i18n/<code>.ts`, one typed catalog per language. The
    English text stays in `src/data/projects.ts` and `src/data/studio.ts`, and
    the other catalogs follow it by project id and feature order.
  - **Check** a Vitest test compares each catalog with English: the same UI
    keys, the same projects, the same count of groups, features, links,
    services and steps, the same placeholders, and no empty string.
  - **SEO** each page sets `<html lang>`, a canonical link, `og:locale` and an
    `hreflang` alternate for each language plus `x-default`.
    `@astrojs/sitemap` writes `sitemap-index.xml` with the alternates, and
    `robots.txt` points to it.
- **Tools added** `@astrojs/sitemap`, Astro's own sitemap integration, and
  Vitest with a `test` task in `mise.toml`.
- **Limits**
  - **Product names** app names, stack names and platform names stay as they
    are.
  - **Other pages** the Memories site, the Langflip page and the games keep
    their own languages.
  - **Fonts** Space Grotesk has no Cyrillic or CJK letters, so those fall back
    to the system font.
- **Docs** `README.md`, `docs/features.md`, `docs/user-flows.md`,
  `docs/architecture.md`, `CHANGELOG.md`.

#### 2026-10-31 Search words and a FAQ on the Langflip page, and a marketing plan

- **Why** the weekly marketing job picks the app page pushed least and makes
  it easier to find. The Langflip page was in no sitemap, its heading held
  only the name, and its text lagged behind the app: fixes now happen while
  the word is typed, and the tray shows the layout.
- **Changes**
  - **`langflip/index.html`** the title, the heading and the first lines name
    what people search for: переключатель раскладки, аналог Punto Switcher.
    A FAQ with 5 questions and the matching `FAQPage` data. The
    `SoftwareApplication` data gets a description, the download link and the
    author. `og:locale`, `og:site_name` and `twitter:card`. A link to the
    Russian home page.
  - **`astro.config.mjs`** `sitemap-index.xml` lists `/langflip/` as a custom
    page, since Astro doesn't build it.
  - **`memories-mobile/index.md`** `SoftwareApplication` data for Memories,
    the one app page that lacked it.
  - **`docs/marketing.md`** new: the plan file the marketing job reads on each
    run. Budget, message, channels, calendar, routine, and the table of app
    pages with the date each was last pushed.
- **Limits** the Langflip page has no 1200×630 image yet, so a shared link
  shows text alone. The home page holds the other apps as sections, so their
  search data stays at the `Organization` level.
- **Docs** `README.md`, `docs/features.md`, `CHANGELOG.md`, `TODO.md`.

#### 2026-11-01 The site opens at workbench-soft.com

- **Why** the Google Play payments profile asks for a website, and the
  studio wants its own domain there. The org bought `workbench-soft.com` at
  Cloudflare Registrar on 2026-10-30, and its DNS sits on Cloudflare.
- **Changes**
  - **Pages settings** the custom domain `workbench-soft.com`, set through
    the API, since `pages.yml` deploys an artifact and GitHub ignores a
    `CNAME` file there. Enforce HTTPS once the certificate is issued.
  - **Cloudflare DNS** the 4 GitHub Pages `A` and `AAAA` records on the apex
    and a `www` `CNAME` to `workbench-soft.github.io`, DNS only (grey cloud),
    so GitHub issues the certificate.
  - **`astro.config.mjs`, `robots.txt`, `langflip/index.html`,
    `memories-mobile/`** the absolute URLs name `https://workbench-soft.com`.
  - **`registry.json`** the edge Worker of workbenchsoft.com takes the site
    from `https://workbench-soft.com`, to skip the redirect.
- **Limits** GitHub sends `workbench-soft.github.io/<path>` to the same path
  on the new domain with a 301. An `app-ads.txt` crawler may refuse a
  redirect to another domain, so each Play listing SHOULD name
  `https://workbench-soft.com` as the developer website.
- **Docs** `README.md`, `docs/architecture.md`, `docs/features.md`,
  `docs/user-flows.md`, `CHANGELOG.md`, `TODO.md`.

### 2026-11-02 Each feature of each repo on the site

- **Why** the person asked that each feature of each project shows on workbench-soft.com. Nine projects had no entry, and many features had no line.
- **Changes** each project in `src/data/projects.ts` names its `repo`, the clone that holds its `docs/features.md`. Each heading there is now a feature name or a group title of the project. Shuttrix, Farnear, Memoire, Lumiere Player, Property Trends, Tripforge, Reddit Desk, Songfactory and Speed Camera Scraper get entries. The 8 other catalogs get each new line.
- **Check** `mise run feature-check` in the workspace folder lists each heading the site lacks.
- **Docs** `README.md`, `CHANGELOG.md`, `docs/features.md`.

#### 2026-11-02 Property Trends under /property-trends/

- **Why** Property Trends, a private repo, needs a free public host for its
  web build and about 100 MB of open data. Cloudflare R2 needs a card, so
  the app joins this site.
- **Changes**
  - **`pages.yml`** a step after the home page downloads the newest
    `property-trends-web-v*` release and unpacks it into
    `_site/property-trends/`. No release means no folder.
  - **Releases** `mise run deploy:web` in `property-trends` publishes them
    and starts this workflow. It keeps the last 3.
- **Limits** GitHub Pages caps the whole site at 1 GB.
- **Docs** `README.md`, `CHANGELOG.md`.

#### 2026-11-02 Groups, icons, screenshots and the studio email

- **Why** the owner asked for the studio email on the domain, the projects split by who they serve, internal tools such as Archon described too, and each app shown with its icon and screenshots.
- **What the visitor gets**
  - **Groups** apps for people, tools for developers, internal studio tools and the archive. The kind `internal` holds ci, Reddit Desk, Songfactory, the camera scraper, Archon, Agent Skills private and the Memories demo NAS.
  - **Icon** beside the project name, from the app's own icon in its repo. A project without one shows its code on a tile.
  - **Screenshots** a strip under the lede, from the repo's screenshots or store images, the Memories site, or a capture of the live web app.
  - **Email** `hello@workbench-soft.com` in place of the Gmail address, on every page of this repo.
- **Changes**
  - **`src/data/media.ts`** new: finds each project's icon and screenshots by id through `import.meta.glob`, so `projects.ts` stays plain data that `feature-check` reads.
  - **`src/components/ProjectPanel.astro`** the icon and the strip, through `astro:assets` `<Image>`.
  - **`src/i18n/`** the group names, the screenshot alt text and the 3 new projects, in each catalog.
- **Limits** the email works once Cloudflare Email Routing forwards it, a step in `TODO.md`. Apps that only run on a phone or a desktop and have no screenshots in their repo show none yet.

#### 2026-11-02 A Games menu and shorter feature lists

- **Why** the owner found no way to the games from the header, and the feature cards of each project took too much room.
- **What the visitor gets**
  - **Games menu** a Games item in the header opens a list: all games, Guess the drawing, Drawing telephone, Clue duel, and the Workbench Games panel below. It stays in the header on a phone too.
  - **Games in Projects** the Workbench Games panel links to each game, beside the link to all of them.
  - **Short features** each feature is one line, its name then its text, in two columns. A project shows its first 6, and a button opens the rest. Search opens them when it jumps to a hidden one.
- **Changes**
  - **`src/data/projects.ts`** the games project gets a link per game. The Nav reads these links, so the menu and the panel stay the same list.
  - **`src/components/Nav.astro`** the Games menu, built like the language menu.
  - **`src/components/ProjectPanel.astro`** the one line features and the Show all button.
  - **`src/components/Palette.astro`** a jump to a hidden feature opens its project's list first.
  - **`src/i18n/`** the menu and button labels and the game link names, in each catalog.
- **Docs** `docs/features.md`, `docs/user-flows.md`, `CHANGELOG.md`.

#### 2026-11-02 Reddit Desk "Steps on top" and Tripforge "To Tickalot"

- **Why** `mise run feature-check` found two headings of the apps' `docs/features.md` missing from the site.
- **What the visitor gets**
  - **Reddit Desk** a Steps on top feature: the Comments tab shows the 3 steps, who takes each, and lights the one that waits.
  - **Tripforge** the feature is named To Tickalot, as in the app's docs.
- **Changes**
  - **`src/data/projects.ts`** the new feature after Find threads, and the renamed one.
  - **`src/i18n/`** the new feature in each of the 8 other catalogs.

#### 2026-11-02 Suno Download joins the tools

- **Why** `suno-download` shipped its first features, and each tool of the org gets a page on the site in the same session.
- **What the visitor gets**
  - **Suno Download** a tool card for the Chrome extension: a ⬇ button beside each song title on suno.com saves the song to `Downloads/Suno`.
  - **Features** Download button on each song, Decrypted in the browser, Done or failed, and Languages, as in the extension's `docs/features.md`.
  - **No links** the repo is private, so the card links to no release.
- **Changes**
  - **`src/data/projects.ts`** the entry after Site Sources, with `repo: 'suno-download'`.
  - **`src/i18n/`** the entry in each of the 8 other catalogs.

#### 2026-11-02 Suno Download leaves the site

- **Why** the owner asked to keep the Suno Download extension off workbench-soft.com.
- **What the visitor gets** the tools list without the Suno Download card.
- **Changes**
  - **`src/data/projects.ts`** and **`src/i18n/`** drop the `suno-download` entry.
  - **`feature-check`** the workspace repo lists `suno-download` in `skip`, so the check asks for no card.

#### 2026-11-03 Development for clients

- **Why** the owner wants the sites built for clients in a section of their own, and `alina-photo` has no card yet.
- **What the visitor gets**
  - **Development for clients** a new filter chip and group, after the tools for developers.
  - **Alina Photography** the first card: portfolio, booking, questions, admin, calendar sync and client galleries, as in the repo's `docs/features.md`.
  - **No links** the site isn't live yet, so the card links to no address.
- **Changes**
  - **`src/data/projects.ts`** a `client` kind in `kinds`, and the entry with `repo: 'alina-photo'`.
  - **`src/i18n/`** the section label and the entry in each catalog.

#### 2026-11-03 Shuttrix privacy policy

- **Why** AdMob won't save the Shuttrix GDPR message without a privacy policy URL, and the Play listing needs one too.
- **What the visitor gets** <https://workbench-soft.com/shuttrix/privacy-policy>: photos, videos and their GPS tags stay on the phone, no data goes to the developer, the AdMob banner in the gallery, the consent form in the EEA, the UK and Switzerland, and "Ad privacy choices" in Settings.
- **Changes**
  - **`shuttrix/`** a Jekyll folder built like `memories-mobile/`: `_config.yml`, a plain layout, the analytics include and `privacy-policy.md`.
  - **`.github/workflows/pages.yml`** a Jekyll step builds it into `_site/shuttrix`.
  - **Docs** `README.md`, `docs/architecture.md`, `CHANGELOG.md`.

### 2026-11-03 Sites menu in the header

- **Why** the owner asked for a link in the header to each site the studio hosts, with the sites of Maria and Alina under "Our clients".
- **What the visitor gets** a Sites menu beside Games. It lists each project whose first link is a page we host, by the project's name, then an "Our clients" group with Aspiration Style, the site of Maria Shilova at `aspirationstyle.ru`.
- **Data** `src/components/Nav.astro` takes the project sites from `projectsIn()`: a first link that starts with `/` or `https://`, minus GitHub, the VS Code Marketplace and the games, which keep their own menu. Client sites sit in `clientSites` of `src/data/studio.ts`, since a client's site is the client's brand. Farnear gets its `farnear.workbench-soft.com` link.
- **Alina** Alina Photography joins the group at `alina-photo.memories-demo-webdav.workers.dev`, its Worker address until she has her own domain.
- **Docs** `docs/features.md`, `CHANGELOG.md`, `TODO.md`.

#### 2026-11-04 Memoire privacy policy

- **Why** Memoire goes to Google Play closed testing with AdMob ads, two one time purchases, Firebase sync and Gemini talk practice. Play Console, App content needs a privacy policy URL.
- **What the visitor gets** <https://workbench-soft.com/memoire/privacy-policy>: cards and answers on the device, the word lookups, Gemini with the person's own key, the phone model download, Sync by pairing code, the AdMob ads with the partner sites link, the consent form, and the Google Play purchases.
- **Changes**
  - **`memoire/`** a Jekyll folder built like `lumiere/`.
  - **`.github/workflows/pages.yml`** a Jekyll step builds it into `_site/memoire`.
  - **Docs** `docs/architecture.md`, `README.md`, `CHANGELOG.md`.

#### 2026-11-04 Lumiere Player privacy policy

- **Why** Lumiere Player is on Google Play testing with an AdMob banner on phones, two one time purchases and a microphone for voice commands. Play Console, App content needs a privacy policy URL before the closed test.
- **What the visitor gets** <https://workbench-soft.com/lumiere/privacy-policy>: positions, NAS logins, the music library and settings on the device, the microphone for the mic button and Hey Lumi, the SponsorBlock hash prefix, the AdMob banner with the partner sites link, the consent form, and the Google Play purchases.
- **Changes**
  - **`lumiere/`** a Jekyll folder built like `tripforge/`: `_config.yml`, the plain layout, the analytics include and `privacy-policy.md`.
  - **`.github/workflows/pages.yml`** a Jekyll step builds it into `_site/lumiere`.
  - **Docs** `docs/architecture.md`, `CHANGELOG.md`.

#### 2026-11-04 Tripforge privacy policy

- **Why** Tripforge is on Google Play testing with AdMob ads and two one time purchases. The Play listing, App content and the AdMob GDPR message need a privacy policy URL.
- **What the visitor gets** <https://workbench-soft.com/tripforge/privacy-policy>: what the search sends to the Tripforge worker and on to Travelpayouts and Wikimedia, saved trips and settings on the phone, the AdMob ads with the partner sites link, the consent form, and the Google Play purchases.
- **Changes**
  - **`tripforge/`** a Jekyll folder built like `skyaltar/`: `_config.yml`, the plain layout, the analytics include and `privacy-policy.md`.
  - **`.github/workflows/pages.yml`** a Jekyll step builds it into `_site/tripforge`.
  - **Docs** `README.md`, `docs/architecture.md`, `CHANGELOG.md`.

#### 2026-11-03 Sky Altar privacy policy

- **Why** Sky Altar now shows real AdMob ads. The AdMob GDPR message and the Play listing need a privacy policy URL.
- **What the visitor gets** <https://workbench-soft.com/skyaltar/privacy-policy>: the camera picture, the position and the settings stay on the phone, the AdMob banner and the full screen ad, the cookies and IDs Google uses with the partner sites link, the consent form in the EEA, the UK and Switzerland, and "Ad privacy choices" in Settings.
- **Changes**
  - **`skyaltar/`** a Jekyll folder built like `shuttrix/`: `_config.yml`, the plain layout, the analytics include and `privacy-policy.md`.
  - **`.github/workflows/pages.yml`** a Jekyll step builds it into `_site/skyaltar`, next to the Astro project page at `/skyaltar/`.
  - **Docs** `README.md`, `docs/architecture.md`, `CHANGELOG.md`.

#### 2026-11-03 Lines of code in the hero

- **Why** the owner wants the site to show, for fun, how many lines of code the studio's programs hold.
- **What the visitor gets** a fifth number under the hero, "Lines of code", that rolls up like the others, with the digits grouped the way the page's language writes them.
- **How it counts**
  - **Repos** each repo of the workspace `repos.json`, minus built copies and moved code: `aspirationstyle-site`, `farnear-site`, `media-organizer`, `shuttrix`, `workbench-soft`.
  - **Files** the files git tracks at `HEAD` of each clone, by source extension: TypeScript, JavaScript, Astro, Rust, Kotlin, Java, Swift, C#, Python, shell, PowerShell, CSS, HTML, SQL and shaders.
  - **Left out** vendored and built code (`vendor/`, `binaries/`, `dist/`, `generated/`, `*.min.*`), the generated `worker-configuration.d.ts`, and blank lines.
  - **Tool** `git grep -cI` per repo, so no new tool joins the stack. tokei counted untracked vendored ExifTool files and gave 1 million.
- **Changes**
  - **`scripts/code-lines.ts`** reads the sibling clones and writes `src/data/code-lines.json`. `mise run code-lines` runs it on the PC, since CI has none of the private clones.
  - **`src/components/Hero.astro`** the fifth stat and locale grouping in the roll up.
  - **`src/i18n/`** `hero.code` label in 9 languages.
  - **Docs** `docs/features.md`, `docs/architecture.md`, `CHANGELOG.md`.
- **Limits** the number changes only when someone runs `mise run code-lines` and commits the JSON.

#### 2026-11-03 Speed Camera Scraper off the projects list

- **Why** the owner wants the scraper off the site. It's an internal helper for SpotTheCam, as the Content rule above already says.
- **Changes** the `speed-camera-location-scraper` entry leaves `src/data/projects.ts` and the 8 other catalogs in `src/i18n/`.
- **Kept** its lines still count in the hero's lines of code, since the scraper is studio code.

### 2026-11-03 Maria's site in clients, folding groups, open source marks

- **Why** the owner wants the site of Maria Shilova listed under Development for clients, last in the group, each group to fold, Internal studio tools folded at first, and each open source project marked with a link to its public repo.
- **What the visitor gets**
  - **Aspiration Style** a panel after Alina Photography: portfolio, order form, admin, fonts and the AI generator, with a link to `aspirationstyle.ru`. Its code sits in a private repo, so it carries no open source mark.
  - **Folding groups** a click on a group title folds or opens it. Internal studio tools starts folded. A chip, an index link or a palette pick opens the group of its project.
  - **Open source** a mark next to the project code and a Source code link to the public GitHub repo: Agent Skills, Local CI, Git aliases, GH Review Notify, Open in Remote Repo, Langflip, Workbench Games and Media Organizer.
- **Changes**
  - **`src/data/projects.ts`** the `aspirationstyle` entry, and a `source` field with the public repo URL.
  - **`src/components/Projects.astro`** each group is a `<details>`, open unless it's `internal`.
  - **`src/components/ProjectPanel.astro`** the open source mark and the Source code link.
  - **`src/components/Palette.astro`** a pick inside a folded group opens it.
  - **`src/i18n/`** the Aspiration Style text and the `openSource` and `source` labels in 9 languages.
- **Docs** `docs/features.md`, `CHANGELOG.md`.

#### 2026-11-03 Tripforge in the Sites menu

- **Why** the Tripforge web app went live at `https://tripforge.workbench-soft.com` on 2026-11-03, so the Sites menu lists it.
- **Changes**
  - **`src/data/projects.ts`** the `tripforge` entry gets its first link, `tripforge.workbench-soft.com`. The Sites menu picks it up, since the link is a page we host.
  - **`src/i18n/`** the same link label in the 8 other catalogs.
- **Docs** `CHANGELOG.md`.

#### 2026-11-10 Project entries match each repo's features.md

- **Why** the app repos added, renamed and merged features in their `docs/features.md`, and `mise run feature-check` listed each one missing from the site.
- **What the visitor gets**
  - **New lines** Pro purchases, ads and new features for Property Trends, Tripforge, Sky Altar, Farnear, Memories, Shuttrix, KeepPad, Tick-a-Lot, ServoHop, Alina Photography, WBS Updater, Reddit Desk, Local CI and SpotTheCam.
  - **Agent Skills** the list follows its features.md: big groups split into one line per skill, and the lines that named private skills go.
  - **disk-reorg** a new internal tool with its own panel.
  - **Updated text** Lumiere Player music and voice, Guitar Upscale chord sheet and play panel, Tripforge, WBS Updater and Local CI lines.
- **Changes** `src/data/projects.ts` and the 8 other catalogs in `src/i18n/`.
- **Docs** `CHANGELOG.md`.

#### 2026-11-12 New screenshots and short videos per project

- **Why** the Play listings got new English screenshots and Foreground service videos, recorded on test data in a clean phone user. The site showed older pictures or none.
- **What the visitor gets**
  - **Screenshots** Shuttrix gets its first two, ServoHop a station price chart, SpotTheCam the Trips sheet, Lumiere Player the music library on a phone.
  - **Videos** KeepPad, Lumiere Player, SpotTheCam and Memories show a short muted video after the screenshots, with the player's own controls.
- **Changes**
  - **`src/data/media.ts`** `videosOf(id)` lists `src/assets/videos/<id>/*.mp4` in name order.
  - **`src/components/ProjectPanel.astro`** a `<video>` per file in the same strip as the screenshots, at the same height.
- **Docs** `CHANGELOG.md`.

#### 2026-11-15 Lumiere Player pitched as a phone player with voice control

- **Why** the card and the Lumiere pages called it a video player for Google TV. It plays video, music and audiobooks on phones with voice control, and also installs on a TV.
- **What the visitor gets** the Lumiere card opens with an Android player with voice control for video, music and audiobooks, which also installs on a Google TV, in all 9 languages. Android leads the platforms.
- **Changes** the tagline, the lede and the platforms in `src/data/projects.ts`, the 8 other catalogs, `lumiere/_config.yml` and the opening of `lumiere/privacy-policy.md`.
- **Docs** `CHANGELOG.md`.

#### 2026-11-15 Deploy from the PC with `mise run deploy`

- **Why** the `ship` rules put a site live from the PC right after the merge. The site went live only on a push to `main`, and the PC had no task for it.
- **Choice** the task starts `pages.yml` on `main` through `gh workflow run`, then waits for the run with `gh run watch`.
  - **Direct upload ruled out** the Pages deploy API takes an Actions OIDC token only, and the Jekyll folders build in a container action. A PC upload would need a second build path.
  - **One path** each Pages deploy builds and uploads in `pages.yml`. Each start outside a push goes through `mise run deploy`: the PC, and the `redeploy` job that a Property Trends release starts.
- **Guard** the task stops when `HEAD` differs from `origin/main`, so an older commit can't put an old build back. The deploy job keeps its own check for the newest `main`.
- **Changes**
  - **`scripts/deploy.ts`** new: the guard, the dispatch and the watch. In Actions it ends after the dispatch.
  - **`mise.toml`** the `deploy` task runs the script.
  - **`.github/workflows/pages.yml`** the `redeploy` job checks out `main` and runs `mise run deploy`. It landed in a second PR, after the `shuttrix-native` PR freed the file.
- **Docs** the Deploy line of `README.md`, `CHANGELOG.md`.

#### 2026-11-16 UX audit: menus, tap targets and the language picker on phones

- **Why** a walk of the home, testers, astrology, 404, Langflip and privacy pages with Playwright at 320, 390 and 1280 px found menus and controls that fail on a phone.
- **What the visitor gets**
  - **Games and Sites menus** open inside the screen at 320 px. They opened off its left edge and cut the game names.
  - **Header on a phone** Games and Sites sit together, with a tap area of 40 px in place of 17 px.
  - **Sites menu** lists Aspiration Style once, under Our clients.
  - **Language picker** on the testers and astrology pages shows a globe and the language code, as the home header does, takes a 40 px tap, and closes on a tap outside or on Escape. The astrology header fits 320 px.
  - **Footer** the links wrap as whole links, each with a 24 px tap area, and the email stays on one line, under the order form too.
  - **Project links** a screen reader skips the ↗ after each store, site and source link.
  - **Search** a Close button replaces the Esc hint, so a phone can close the search box too.
- **Changes** `src/components/Nav.astro`, `src/components/Palette.astro`, `src/components/Contact.astro`, `src/components/ProjectPanel.astro`, `src/pages/[...lang].astro`, a new `src/components/LangPicker.astro` for `src/astrology/Shell.astro` and `src/testers/TestersPage.astro`, and the `palette.close` key in the 9 catalogs of `src/i18n/`.
- **Left** findings that need a decision sit in the `UX audit` section of `TODO.md`.
- **Docs** `CHANGELOG.md`.

### 2026-11-17 About and Privacy pages, one contact email

- **Why** the owner chose on 2026-11-17: the site gets its own About and
  Privacy pages for AdSense review, the footer stops saying "no ads" while
  the astrology articles show AdSense, and every page uses
  `hello@workbench-soft.com`.
- **Pages** `/about/` and `/privacy-policy/`, and `/<lang>/` versions in the
  9 languages, from `src/legal/LegalPage.astro` and `src/legal/i18n/`. The
  privacy page names FormSubmit, AdSense, GitHub Pages and Cloudflare, and
  links `/privacy` for Workbench MCP, which stays as it is.
- **Footer** About and Privacy replace the Memories policy link. The hero
  stat reads "Ads on the studio pages", and the footer line says the
  astrology articles show ads.
- **Email** the testers page takes `email` from `src/data/studio.ts`.
- **Check** `src/legal/legal.test.ts` keeps the sections and links of each
  catalog in step with English.
- **Docs** `CHANGELOG.md`.

### 2026-11-17 Phone menu, touch search hint, a smaller order button

- **Why** the owner chose on 2026-11-17 to settle the UX audit of
  2026-11-16: a menu for the hidden section links, touch wording for the
  search hint, and an order button that covers less.
- **Menu** below 980 px a menu button in the header lists Services,
  Projects, Process, Engineering and Contact. The `nav.menu` key holds its
  label in the 9 catalogs. Below 400 px the header search button gives way to
  the Find chip of Projects, so the language button stays on a 320 px screen.
- **Search hint** a touch screen with no hover reads the `projects.searchTouch`
  sentence in place of the one with the `/` key, and the Find chip drops its
  `/`.
- **Order button** it hides while the order form or the footer is on screen,
  and on a phone it is a round icon with its label for screen readers.
- **Changes** `src/components/Nav.astro`, `src/components/Projects.astro`,
  `src/components/Contact.astro`, the 9 catalogs of `src/i18n/`.
- **Docs** `CHANGELOG.md`.

### 2026-11-17 Light and dark follow the system on every page

- **Why** the owner chose on 2026-11-17 that each page follows the light or
  dark theme of the system: the studio pages were dark only, while Langflip
  and the Jekyll pages were light only.
- **Studio pages** `src/styles/global.css` keeps the dark palette and adds a
  light one under `prefers-color-scheme: light`. Each colour passes WCAG AA on
  the three backgrounds. Hard-coded panels, tints and the astrology accents
  became tokens: `--panel`, `--panel-2`, `--bg-rgb`, `--menu`, `--tint`,
  `--sun`, `--moon`, `--yours`, `--err` and `--acc-l` for the project accents.
- **Hero** `src/scripts/field.ts` draws the grid as dark ink on paper when the
  system is light, through a `uLight` uniform that follows the system.
- **Jekyll pages** the layouts of Memories, Memoire, Shuttrix, Sky Altar,
  Tripforge and Lumiere add GitHub's dark colours for a dark system, and the
  footer links the app's project on workbench-soft.com.
- **Langflip** `langflip/index.html` gets a dark palette.
- **Docs** `CHANGELOG.md`.

### 2026-11-17 Privacy pages link Google Play, the order button keeps room

- **Why** the owner's UX audit answers of 2026-11-17 ask for two things the
  earlier entries left out: each privacy policy footer links the app's Google
  Play listing, and the page keeps room at the bottom for the order button.
- **Privacy pages** the footer of each Jekyll layout adds a Google Play link
  to `https://play.google.com/store/apps/details?id=com.workbenchsoft.<id>`,
  the same package names `src/testers/apps.ts` uses. The policy text stays.
- **Order button** on a phone the page scrolls a search result, a focused
  field or an anchor to sit above the round button, through
  `scroll-padding-bottom`, so the button covers no row the page brings into
  view.
- **Menu panel** the header menus get a solid panel, since the hero
  headline showed through the open phone menu.
- **Changes** the 6 `_layouts/default.html` files,
  `src/components/Contact.astro` and `src/components/Nav.astro`.
- **Docs** `CHANGELOG.md`.

### 2026-11-18 a push deploys only the part it changed

- **Why** each push to `main` built and deployed the whole site, a `TODO.md` edit too. The org moves each repo to the shared `affected` step of `workbench-soft/ci`.
- **Products** `.github/affected.json` names 3: `site` (the Astro pages, `public/`, the app folders such as `tripforge/`, the root files), `games` (`apps/**`, `registry.json`) and `shuttrix-native` (`native/**`, tag `shuttrix-native-*`). Its `ignore` holds the repo docs only: `README.md`, `CHANGELOG.md`, `TODO.md`, `docs/`, `specs/`, `design/`. The default ignore of all Markdown would skip the app pages, which are Markdown. The lint configs belong to no product, so a change to one checks everything.
- **Pages** `pages.yml` starts with an `affected` job on a push, `since: checks` and `product: site`, against the last green Pages run on `main`. On `run=false` the checks, the build and the deploy skip. A pull request, a run by hand, the nightly code count and the property-trends redeploy build as before.
- **Games** `games.yml` does the same with `product: games` on a push.
- **Shuttrix native** `shuttrix-native.yml` runs by hand only, which counts as everything, so it keeps no step.
- **Proof** `mise x -- node ci/scripts/affected.ts --since checks`:

| HEAD      | Base       | Change                           | Product           | Result      |
| --------- | ---------- | -------------------------------- | ----------------- | ----------- |
| `60eb6a9` | `60eb6a9^` | `tripforge/privacy-policy.md`    | `site`            | `run=true`  |
| `04b6748` | `60eb6a9`  | `TODO.md` only                   | `site`            | `run=false` |
| `13b227c` | `13b227c^` | `src/data` and `src/i18n` (#190) | `site`            | `run=true`  |
| `13b227c` | `13b227c^` | the same                         | `games`           | `run=false` |
| `13b227c` | `13b227c^` | the same                         | `shuttrix-native` | `run=false` |

### 2026-11-24 НейроИгры becomes NeuroHop

- **Why** the app got a new name, NeuroHop, and a new domain.
- **Panel** the project id and anchor go from `neuroigry` to `neurohop`, and the name shows as NeuroHop in all 9 languages. The site keeps one name per project, so `/ru/` shows NeuroHop too.
- **Links** the site link is <https://neurohop.workbench-soft.com>, the privacy link <https://neurohop.workbench-soft.com/privacy>. Android stays coming soon.
- **Kept** `repo: 'neuroigry'` and the `neuroigry-v<version>` release tag, since the GitHub repo kept its name then. The repo is `neurohop` since 2026-12-25.
- **Changes** `src/data/projects.ts`, the 8 catalogs in `src/i18n/`, `src/data/architecture/neurohop/`, `src/assets/icons/neurohop.png`, `CHANGELOG.md`.

## 2026-12-07 Declarative catalogs and historical feature reconciliation

- **Content** migrate the English project catalog and eight translated catalogs to strict JSON, with typed loaders retaining the existing import interfaces. Static architecture data for Baristep, KeepPad, Memoire, Sky Altar and SongCatcher uses JSON with a small typed loader per language. Existing architecture records remain readable during migration.
- **Validation** retain catalog keys, placeholders, feature order and architecture parity tests; the translated-feature loader checks each name/text pair has exactly two strings. JSON contains static data only; executable modules remain subject to the source-line rule.
- **Coverage** document the Play edition and accessible guide controls of Baristep, KeepPad readability, Memoire recovery, Sky Altar first-use controls and the SongCatcher launcher widget in all nine languages, with implementation details in architecture. These entries describe the documented implementations, not independent native release verification.
- **Audit** the workspace checker accepts the new project JSON and legacy TypeScript catalogs when inspecting historical revisions. No change to release gates.

### 2026-12-07 Search, authoring and desktop settings documentation

- **Coverage** reconcile Medpoisk manufacturer search and provider recovery,
  NeuroHop recoverable editor drafts and free-only browsing, and Langflip
  exception editing. Add the feature and architecture entries in all nine
  languages, preserving the previous feature order and texts.
- **Data** use strict declarative JSON for these three architecture sets,
  with the existing typed loader paths preserved. No source-line exemption.
- **Acceptance** compare the translated catalogs and architecture keys with
  English, run website checks and verify publication before reporting delivery.

### 2026-12-07 Accessibility and recoverable workflows documentation

- **Coverage** add the public accessibility test generation skill, photography
  accessibility and booking/gallery recovery, design generation recovery and
  SongFactory catalog recovery. Document supported behavior without asserting
  universal accessibility compliance, deployment or access to client-only data.
- **Data** add all five feature and architecture entries to nine languages.
  Store the four affected architecture sets as declarative JSON with the
  existing typed import interfaces. Preserve previous data and ordering.
- **Acceptance** verify catalog and architecture parity, source limits, main
  checks and actual publication. Keep private audit and release evidence in
  the corresponding repositories.

### 2026-12-12 The Sky Altar sky under /skyaltar/sky/

- **Why** the owner asked for the live Sky Altar sky on the site. The app
  already builds its sky for the web, so the site hosts that build.
- **Changes**
  - **`pages.yml`** the step that unpacks Property Trends now also unpacks
    the newest `skyaltar-web-v*` release into `_site/skyaltar/sky/`, after
    the Jekyll Sky Altar pages. No release means no folder. A Sky Altar web
    release starts the `redeploy` job too.
  - **Releases** the Release workflow of `skyaltar` publishes one on each
    push to `main` that ships an APK, after a browser launch check.
  - **Page** the Sky Altar card gets "Open the sky" as its first link, in
    each of the 9 languages, and its Web platform links there.
- **Limits** the first visit loads CanvasKit, about 7 MB, before the sky
  shows.
- **Hidden folders** the first live sky stayed blank: Expo puts its fonts
  under `assets/node_modules/.pnpm/`, and the Pages artifact dropped each dot
  folder, so the fonts 404ed. `upload-pages-artifact` now runs with
  `include-hidden-files: true`, which also serves
  `public/.well-known/security.txt` for the first time.

## 2026-12-13 Design system page

- **What** `/docs/design-system/` explains the shared design system: rules,
  tokens, product themes, the decision guide, generators, how an app syncs,
  wires and checks it, how it changes, and where the rollout stands. The
  docs index links it.
- **Kept in step** the design rules in `agent-skills-private` require each
  change to the design system to update this page in the same change set.

### 2026-12-14 Design system guide in every language

- The design system guide belongs to the documentation index for each locale.
- The guide MUST use the same localized routes and language picker as the app guides. The app catalog MUST continue to link each app guide from its project.
- The site checks MUST cover index links and locale parity for both the design system guide and the app guides.

## 2026-12-14 Design system page: raw color check

- **What** the "Check" step of `/docs/design-system/` now explains the raw
  color ratchet in all 9 languages: a file may not gain a hex code or other
  raw color, and old files may only lose theirs.

## 2026-12-14 Design system page: domain exceptions

- **What** the "Check" step now says that data colors and brand art may be
  listed as raw color exceptions with a written reason, in all 9 languages.

### 2026-12-15 Workspace commit quality guide

- **What** the workspace guide and documentation index in all nine languages
  describe local formatting, the planned API commit trigger, scoped lint,
  safe fixes and main Checks/AutoHeal fallback.
- **Status** distinguish existing local formatting from planned cloud and
  lint coverage. Publish no private source or infrastructure details.
- **Verification** retain guide routes and locale parity; check the actual
  published page after the Pages deployment.

### 2026-12-15 Workspace local scoped lint status

- **What** update the Workspace guide in all nine languages to describe the current local scoped lint adapters: Ruff for Python, Oxlint for eligible JavaScript and TypeScript, ShellCheck for explicitly listed shell paths, and markdownlint-cli2 for staged Markdown when pinned and declared in the repository lint task.
- **Cloud** document the trusted checkout executor for cloud agents with an approved shell, and state that connector-only sessions cannot execute local tools.
- **Limits** GitHub API and web commits still bypass the local hook. A server-side API commit operation is not available. Main Checks and AutoHeal remain the fallback; full project checks stay on main. Fleet coverage and AutoHeal parity remain in rollout.
- **Verification** compare the nine localized guide sections and routes, run the existing Pages build and verify the published guide after deployment. A local feature-check is unverified in this connector-only session.

### 2026-12-15 Workspace guide: current local lint adapters

- **Content** describe the current local staged adapters in all nine languages: Ruff, Oxlint, ShellCheck and conditional Markdownlint. State the pin and task requirements and the exact-path, diagnostics-only behavior.
- **Cloud** document the trusted checkout executor for agents with an approved shell. Explain that connector-only sessions cannot execute local tools.
- **Limits** direct GitHub API and web commits still bypass the local hook; a server-side API commit operation is not available. Main Checks and AutoHeal remain the fallback, with full project checks on main.
- **Acceptance** preserve localized routes and guide links. Verify the Pages deployment and published guide. Manual locale comparison is not a substitute for the local feature-check.

### 2026-12-15 Songfactory catalog documentation parity

- **Why** Songfactory main now includes new-song drafting, a reusable style library, bilingual categorized lyric review and resumable Check all runs. The public project panel, architecture records and localized user guides described only the earlier catalog.
- **Changes** update the Song catalog feature in the project catalog and all nine architecture records; add the same user-facing flow and limits to all nine Markdown guides; add a site feature entry with the canonical Songfactory spec link.
- **Limits** Songfactory is an internal studio tool. Public copy describes user-visible workflows only and excludes account-pool, browser-profile and internal automation details.
- **Verification** the Pages build, localized route/link check, catalog parity, lint and production publication must pass on the merged revision.
