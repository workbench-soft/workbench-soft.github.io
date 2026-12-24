# Party games at workbenchsoft.com/games

## What it does for the person

- **One link** a person opens `/games/`, presses "Create a room" and sends the
  room link. Friends open the link, type a name and land in the same lobby.
- **Guess the drawing** players take turns. The artist picks one of 3 words
  and draws it. The others type guesses in the chat, and a faster right guess
  earns more points.
- **Drawing telephone** each player writes a phrase. The next player draws it,
  the one after describes the drawing, and so on round the group. At the end
  the host shows each story step by step.
- **Clue duel** two teams share a board of 12 words. Each team's clue giver
  sees 2 secret words and gives a one word clue. Both clues are public, so a
  team may pick the other team's words for a point each.
- **Kids mode** on by default, so a child who can't read or type still
  plays. A tap on an animal joins the room. Each word has a picture and a
  speaker button that reads it aloud. Guessers tap one of 4 pictures in place
  of typing. Timers show as a shrinking circle, and a right guess plays a
  sound with confetti. The host turns it off under "For little ones" in the
  lobby.
- **Free** no account, no install, no payment. A banner sits on the content
  pages, in the lobby and on the results screen. The game screens stay clear
  while someone plays.
- **Languages** English and Russian pages. The room, word lists and voice in 9 languages.
- **Apps** one Android app and one iOS app hold all three games and Kinetic
  Studio, with an AdMob banner in the lobby and on the results. Remove ads
  and Restore purchase sit under the lobby.

The games take the party game genres, with their own names, rules and look.
They copy no existing product.

## User flows

1. A person opens `/games/` or `/games/ru/` and presses "Create a room".
2. The page makes a 6 letter code and opens `/games/r/<code>`.
3. The room page shows a row of animals. A tap on one joins, and the browser
   keeps the pick. A name is optional.
4. The first person in the room is the host. The host picks the game and its
   settings, then presses Start.
5. A game ends on the results screen. The host goes back to the lobby, and the
   same room plays again.

A player who reloads or loses the network comes back to the same seat and
score, since the browser keeps a secret token.

## How it works: modules, files, data

- **Micro frontends at the edge** `apps/edge` is the Worker on
  workbenchsoft.com. `registry.json` maps each top path to the app that owns
  it. `/games` goes to the games Worker through a service binding, and every
  other path goes to the public site on GitHub Pages.
- **Public site** the root files and `memories-mobile/` keep their own build
  in `pages.yml`, as before.
- **Games site** `apps/games` builds static pages with Astro into
  `dist/games/`. The pages ship no JS except the "Create a room" button.
  Preact runs the room app on `/games/room/`.
- **Games Worker** `apps/games/worker/index.ts` serves `dist/`, rewrites
  `/games/r/<code>` to the room page, and passes `/games/ws/<code>` to the
  room's Durable Object.
- **Room object** one Durable Object per room code, with the Hibernation API,
  so an idle room costs no run time. Alarms drive the timers.
- **Game logic** `apps/games/src/server/` holds the rules as plain classes.
  Vitest runs them with a fake clock.
- **Drawing engine** `apps/games/src/shared/canvas.ts` keeps a drawing as a
  list of actions on an 800 by 600 grid. The server and every browser apply
  the same actions, and `src/drawing/` paints them.
- **Storage** the room object writes the room after each change, the drawing
  at most every 2 seconds, and each telephone entry once. 30 minutes after the
  last player leaves, the room deletes its storage.
- **Apps** Capacitor wraps `dist/` for Android and iOS. The apps load the
  pages from local files and open the sockets on workbenchsoft.com.

## Limits

- **Players** 2 to 12 in a room, 4 or more for the clue duel. A player who
  joins mid game waits for the next turn, or the next game in telephone. A
  room keeps 24 seats at most, offline players included.
  A game left with too few players online waits 20 seconds for one to come
  back, so a reload keeps it going, then goes back to the lobby.
- **Free plan** Workers Free gives 100,000 requests a day. With hibernation 20
  WebSocket messages count as 1 request. The artist sends points 12 times a
  second, about 40 hours of drawing a day before the limit.
- **Ads** AdSense needs the domain on Google's approval list. Until then the
  slots stay empty and take no space. AdSense stays off inside the apps.
- **iOS** a build needs a Mac, here GitHub's macOS runner, and the paid
  Apple developer account.

## Launch plan

- **Search** static pages per game and per language, `hreflang` pairs, a
  sitemap, JSON-LD, `noindex` on room pages, a share image. Then Search
  Console and Bing Webmaster Tools through the `seo-setup` skill.
- **Ads** AdSense for the site, AdMob for the apps, both on publisher
  `pub-8598703460892343`, with `ads.txt` and `app-ads.txt` at the domain root.
  The `ads-setup` skill does the dashboards and the consent message.
- **Google Play** package `com.workbenchsoft.games`, through the
  `play-release` skill.
- **App Store** the same bundle id, built and uploaded by `games-ios.yml`
  on GitHub's macOS runner.
- **Marketing** groups of friends, streamers and teachers who play party games
  online. First channels: Reddit game threads, VK and Telegram groups, a
  Product Hunt launch, through the `marketing` skill.
- **Domain** workbenchsoft.com moves its DNS to Cloudflare, so the edge Worker
  can take the whole domain.

## Changes

### 2026-10-30 First version: three games, edge, apps

- **Why** the owner wants free drawing and word party games on
  workbenchsoft.com/games: a room by link, a guessing game, a telephone game
  on the same drawing engine, a team word game, fast pages that rank, light
  ads, apps on both stores, and no hosting bill.
- **Changes**
  - `apps/games/src/shared/` message types, drawing actions, word helpers.
  - `apps/games/src/server/` the room and the three games, with tests.
  - `apps/games/worker/` the Worker and the room Durable Object.
  - `apps/games/src/drawing/` the canvas painter, flood fill, the board.
  - `apps/games/src/game/` the Preact room app.
  - `apps/games/src/pages/` the landing, game, privacy and about pages.
  - `apps/games/android`, `apps/games/ios` the Capacitor apps with AdMob.
  - `apps/edge/` and `registry.json` the edge Worker for workbenchsoft.com.
  - `.github/workflows/games.yml` checks on pull requests, deploys on main.
- **Steps**
  1. This spec.
  2. The games app with its tests.
  3. The edge Worker and the route registry.
  4. The Android and iOS apps.
  5. Docs, CI, changelog, TODO.
- **Docs** `README.md`, `docs/architecture.md`, `docs/user-flows.md`,
  `docs/features.md`, `CHANGELOG.md`.

### 2026-10-30 Audit fixes: protocol version, seat cap, safer rooms

- **Why** the app audit found rooms a bad message can break, and a socket
  format with no version. The apps ship their own copy of the client, so old
  installs keep talking to each new Worker.
- **Changes**
  - `apps/games/src/shared/protocol.ts` `PROTOCOL` version 1. The client
    sends it in `hello`, and the room object keeps it with the socket. A
    `hello` without it counts as version 1.
  - `apps/games/src/server/room.ts` a room keeps at most 24 seats. A new
    player past that takes the seat of the newest offline player, so the
    players of a running game keep their seats and scores.
  - `apps/games/src/server/` a kick in telephone moves the step on, and a
    pick with a bad index is ignored.
  - `apps/games/worker/room-object.ts` drops a message that isn't an object.
  - The join form and the room page accept only the letters a room code uses.
- **Steps** one commit per fix, each with its test where the code has tests.
- **Docs** `apps/games/docs/architecture.md`, `CHANGELOG.md`.

### 2026-10-31 No ads on the developer's phone

- **Why** the developer wants each Workbench Soft app on their phone without ads, and a way to see the ads too.
- **How** `apps/games/src/game/dev-device.ts` holds the SHA-256 of `WORKBENCH_DEV_KEY`, a key that stays on the developer's PC. `scripts/dev-phone.ts` in the `workspace` repo sends `workbenchsoft-dev://unlock?key=…` to the app over adb, and `@capacitor/app` hands it to the page. A matching key hides the banner. `&ads=1` brings Google's test banner, since AdMob bans taps on real ads from the publisher, and `&ads=0` hides it again.
- **Changes**
  - `apps/games/src/game/dev-device.ts` new, with a test.
  - `apps/games/src/game/admob.ts` reads the link, skips the banner on the developer's phone, and picks the test unit there.
  - `apps/games/package.json` gets `@capacitor/app`, and the Android and iOS projects list it.
- **Steps** this entry, then the code with its test, then the docs.
- **Default** the owner chose on 2026-11-17 that a new room starts with kids mode off, so the banner shows unless the host turns it on.
- **App Links** `well-known/assetlinks.json` holds the Play app signing certificate, read from the generated APK of build 1. The manifest opens `/games/r/` links in the app.
- **Docs** `apps/games/docs/features.md`, `CHANGELOG.md`.

### 2026-11-02 Move the games to games.workbench-soft.com

- **Why** the games never deployed: the repo has no Cloudflare token, and
  workbenchsoft.com sits on Bluehost with no site. The studio domain
  `workbench-soft.com` already sits on Cloudflare, so the games move there.
- **How** the games Worker gets its own custom domain,
  `games.workbench-soft.com`. Cloudflare makes that record and its
  certificate on deploy. The apex keeps its grey cloud records to GitHub
  Pages, so GitHub still issues the site certificate. The root of the
  subdomain already redirects to `/games/`.
- **Edge** `apps/edge` stays in the repo, undeployed. It would need the
  Cloudflare proxy on the apex, which `docs/architecture.md` rejects.
- **Changes**
  - `apps/games/wrangler.jsonc` the custom domain route.
  - `apps/games/src/shared/paths.ts`, `astro.config.mjs` the default site
    `https://games.workbench-soft.com`. The tests follow.
  - `apps/games/src/site/info.ts` the contact address is the studio's.
  - `.github/workflows/games.yml` deploys the games once the token exists.
    The edge step waits for `EDGE_ENABLED`, as before.
  - `robots.txt` names the games sitemap on the new host.
  - The home page links the games from its projects.
- **Steps** this entry, then the domain, then the link, then the docs.
- **Docs** `README.md`, `apps/games/README.md`, `apps/games/docs/`,
  `apps/edge/README.md`, `docs/architecture.md`, `CHANGELOG.md`, `TODO.md`.

### 2026-11-02 Show test ads switch on the developer's phone

- **Why** the developer wants to hide and show the ads right in the app, as
  the other Workbench Soft apps do. Until now only `mise run dev-phone --
  --ads on` could bring the test banner back.
- **How** the lobby gets a "Show test ads" box, only in the app and only on a
  phone that got the developer key. The same rules as before decide who sees
  it: the key link of `dev-phone` marks the phone. Ticking the box shows
  Google's test banner, clearing it hides the banner. The link's `&ads=1` and
  `&ads=0` still set it.
- **Changes**
  - `apps/games/src/game/dev-device.ts` keeps both flags in signals, so the
    box and the banner follow a link that lands while the app runs.
  - `apps/games/src/game/admob.ts` gets `setDevAdsShown`, which saves the
    choice and brings the banner back or drops it.
  - `apps/games/src/game/Lobby.tsx` shows the box under the settings.
  - `apps/games/src/game/i18n.ts` the label in English and Russian.
- **Steps** this entry, then the code with its test, then the docs.
- **Docs** `apps/games/docs/features.md`, `CHANGELOG.md`.

### 2026-11-02 Kids mode: simple enough for a toddler

- **Why** the owner wants every game simple and clear even for a small child.
  A UX audit on a 390 px phone found that all three games need reading and
  typing: the name to join, guesses in the chat, phrases and clues. The lobby
  puts Start below 9 settings, the timers are bare numbers, the colors are
  26 px, the trash wipes the drawing in one tap, and the logo, the language
  button and Remove leave or kick in one tap.
- **How** a room setting `kids`, on by default and shown at the top of the
  lobby as "For little ones".
  - **Join** a grid of 12 animals. A tap joins at once. The name field is
    optional, and an empty name takes the animal's name. The animal shows as
    the avatar.
  - **Words** kids mode draws from a list of words that each have an emoji,
    in English and Russian, without the host's own words. The artist sees the emoji next to each choice and
    a speaker button that reads the word with the browser's speech.
  - **Guessing** in kids mode each guesser gets 4 picture cards, the word and
    3 others. A tap guesses. A wrong card greys out and costs 100 points of
    that guess. Typing in the chat still works.
  - **Time** kids mode gives 30 s to pick and 120 s to draw, with no letter
    hints. Every timer becomes a circle that empties, with the number inside
    only outside kids mode.
  - **Joy** a right guess plays a short chime and confetti for the guesser.
    The turn end shows stars in kids mode in place of points, and the
    results give the top three a cup and two medals.
    The turn end panel sits low and see through, so the drawing stays in
    sight.
  - **Lobby** one big Play button at the top of the game card. Each game card
    gets a picture and a three-step "How to play" row with a speaker button.
    The other settings fold under "Settings". Guests see a large waiting
    message.
  - **Drawing** 12 colors at 40 px, 3 sizes, 48 px tool buttons. The trash
    asks for a second tap within 3 seconds.
  - **Voice** chat, telephone and duel text fields get a microphone button
    where the browser has speech recognition.
  - **Safety** the logo asks before it leaves a running room, the language
    button shows only in the lobby, and Remove asks before it kicks.
  - **Telephone** the album says "wrote", "drew", "described" in the past
    tense, and the step counter stays on one line.
  - **Clue duel** the card says "8+", and secret words get a thick border and
    a star, so color alone doesn't carry them.
  - **Home** each game card shows a big picture.
- **Protocol** `kids` joins the settings, `avatar` joins `hello` and the
  player view, `options` and `wrong` join the guess view, and `tap` is a
  new client message. All are optional, so old app installs keep working and
  type their guesses. `PROTOCOL` stays 1.
- **Changes**
  - `apps/games/src/words/kids.ts` the picture words.
  - `apps/games/src/shared/` the protocol fields, the avatar list.
  - `apps/games/src/server/guess.ts`, `room.ts` kids words, times, tap
    guesses, avatars, with tests.
  - `apps/games/src/game/` join grid, lobby, timer, guess cards, confetti,
    speech, microphone, confirmations, telephone and duel fixes.
  - `apps/games/src/drawing/Board.tsx` the toolbar.
  - `apps/games/src/styles/global.css` and its parts in `styles/layout/` sizes and the new parts.
  - `apps/games/src/components/Home.astro` game pictures.
- **Steps** this entry, then the server with tests, then the room app, then
  the docs.
- **Docs** `apps/games/docs/features.md`, `apps/games/docs/user-flows.md`,
  `CHANGELOG.md`.

### 2026-11-03 Real AdMob IDs in the Android app

- **Why** the AdMob app "Workbench Games" and its banner "Games lobby banner"
  now exist on publisher `pub-8598703460892343`. Store builds still showed
  Google's test ads.
- **How** the IDs are public, so they sit in the code as defaults. A release
  build of the Android app gets the real App ID
  `ca-app-pub-8598703460892343~1509665312` and the real banner
  `ca-app-pub-8598703460892343/4481644716`. A debug build gets Google's test
  App ID and test banner. The page reads the build type from
  `window.Capacitor.DEBUG`, which Capacitor sets for a debuggable build. The
  developer's phone keeps the test banner in every build. iOS stays on
  Google's test IDs until it has its own AdMob app.
- **Override** `-PadmobAppId` and `PUBLIC_ADMOB_BANNER_ANDROID` still win
  over the defaults.
- **Changes**
  - `apps/games/android/app/build.gradle` the real App ID for release, the
    test one for debug.
  - `apps/games/src/game/ad-unit.ts` new, picks the banner unit, with a test.
  - `apps/games/src/game/admob.ts` uses it.
  - `apps/games/android/app/src/main/AndroidManifest.xml` the comment.
- **Left** a `remove_ads` purchase like the other studio apps, the GDPR
  message, the Play declarations and AdSense for the site, in `TODO.md`.
- **Steps** this entry, then the code with its test, then the docs.
- **Docs** `apps/games/README.md`, `apps/games/docs/features.md`,
  `CHANGELOG.md`, `TODO.md`.

### 2026-11-10 Join screen for all, language, room link, clearer points

- **Why** the owner found that the host skips the animal and the name: a
  browser that joined once goes straight into the lobby. The language sits as
  a bare EN/RU button, the room link shows only in the lobby, and the points
  of guess the drawing read as random.
- **Join** each person who opens a room in a new tab sees the join screen,
  the host too. It shows the saved animal picked and the saved name filled
  in, a language picker, and a Join button. A tap on an animal still joins
  at once. A reload in the same tab goes straight back in.
- **Change** the own row in the lobby gets a Change button. It opens the
  join screen again, and Join sends a new `profile` message with the name and
  the animal. The message is optional, so old app installs keep working.
- **Language** a picker with English and Русский on the join screen and in
  the header. A new room takes the host's language for its words, as before.
  The other 7 languages of the studio need word lists and stay a follow-up.
- **Link** the header shows a copy link button in every phase, so the host
  alone in a room, and every player in a game, can send it at once.
- **Points** a right guess earns 50 to 300 by speed, times a length factor:
  0.9 for 3 letters, 1.0 for 5, up 0.05 a letter to 1.3 at 11 or more. The
  artist earns the average of the guessers' points times the share of
  players who guessed, so a fast guess by everyone pays the artist the most.
  A wrong picture in kids mode still costs 100. The lobby shows these rules
  in one line under "How to play".
- **Changes**
  - `apps/games/src/server/guess.ts` the new points, with tests.
  - `apps/games/src/server/room.ts`, `shared/protocol.ts` the `profile`
    message.
  - `apps/games/src/game/` the join screen, the language picker, the header
    link, the Change button, the points line, in English and Russian.
- **Steps** this entry, then the server with tests, then the room app, then
  the docs.
- **Docs** `apps/games/docs/features.md`, `apps/games/docs/user-flows.md`,
  `CHANGELOG.md`.

### 2026-11-10 A party look for all three games

- **Why** the owner wants the games to look as if a top designer drew them,
  catchy enough to take the breath away, in all three games.
- **How** a "party night" look over the same markup:
  - **Scene** a deep night background with slow colored glows in dark mode,
    a candy pastel one in light mode. Cards float as frosted glass with a
    thin gradient rim.
  - **Type** Fredoka, a round display face, for headings, buttons and the
    word, from `@fontsource-variable/fredoka` in the bundle, so the apps
    work offline. The body keeps the system face for speed.
  - **Colour per game** guess the drawing glows pink to orange, drawing
    telephone teal to blue, clue duel violet to red. The home cards, the
    lobby game buttons and the play bar take the game's colors.
  - **Buttons** chunky with a pressed edge that sinks on tap, a shine that
    sweeps the Play button, and a soft glow on focus.
  - **Motion** the game pictures bob, cards rise on hover, the right guess
    pops. Everything stops under reduced motion.
- **Library** `@fontsource-variable/fredoka`, since the `stack` skill names
  no font package. It is free under the OFL.
- **Changes**
  - `apps/games/src/styles/look.css` and its parts in `styles/look/`, new, loaded after `global.css`.
  - `apps/games/src/layouts/Page.astro`, `src/pages/room.astro` load it.
  - `apps/games/src/game/` a `data-game` mark on the room for the colors.
  - `apps/games/package.json` the font.
- **Steps** this entry, then the look, checked on the home page, the join
  screen, the lobby and each game at 390 px and on desktop, then the docs.
- **Docs** `apps/games/docs/features.md`, `CHANGELOG.md`.

### 2026-11-11 Seven more languages in the games

- **Why** the studio ships every app in 9 languages. The games had only
  English and Russian, so a German or Japanese family read and drew in a
  language they don't speak.
- **How** the games screens, the word lists, the kids picture words, the
  telephone starting phrases, the animal names and the voice now come in
  `en`, `ru`, `de`, `fr`, `es`, `zh`, `ja`, `ko` and `nb`. The join screen
  picker and the lobby word language list show all 9. A browser in one of
  them starts in it. The static pages stay in English and Russian, so a new
  language links to the English home.
- **Changes**
  - `apps/games/src/shared/protocol.ts` `LANGS`, `Lang` with 9 codes,
    `isLang`, `LANG_NAMES` and `SiteLang` for the 2 page languages.
  - `apps/games/src/site/` takes `SiteLang`.
  - `apps/games/src/game/locales/` one catalog per new language.
  - `apps/games/src/words/` a word list and starting phrases per language,
    the kids words and animal names in each.
  - `apps/games/src/server/room.ts`, `worker/room-object.ts` accept each code.
  - A test checks each language has its words, phrases and kids words.
- **Steps** this entry, then the code, then `mise run check`, then the docs.
- **Docs** `apps/games/docs/features.md`, `CHANGELOG.md`.

### 2026-11-11 Shape tools: line, rectangle, circle

- **Why** the owner asked for shape tools in the drawing games. A straight
  line or a round sun is hard to draw by hand, most of all for a child.
- **How** the artist picks Line, Rectangle or Circle next to the pen and drags
  from one corner to the other. A preview follows the finger. On release
  the shape lands as one ordinary stroke in the pen colour and size, so fill,
  undo and the server work on it as on any line. A circle or a rectangle is
  closed, so the fill paints its inside. The others see the shape when the
  finger lifts.
- **Changes**
  - `apps/games/src/drawing/shapes.ts` turns a drag into the grid points of
    each shape, with a test.
  - `apps/games/src/drawing/Board.tsx` the 3 shape buttons, the drag and a
    preview canvas over the board.
  - `apps/games/src/styles/layout/stage.css` the preview canvas sits over the board.
  - `apps/games/src/game/i18n.ts`, `locales/` the 3 button names in 9
    languages.
- **Limits** no protocol change, so an old app sees each shape as a stroke.
- **Steps** this entry, then the code, then `mise run check`, then the docs.
- **Docs** `apps/games/docs/features.md`, `apps/games/docs/user-flows.md`,
  `CHANGELOG.md`.

### 2026-11-13 Plan: a Remove ads purchase

- **Why** the other studio apps sell `remove_ads` once, and the games show a
  banner with no way to drop it. The Play app now exists on closed testing.
- **Product** a one-time in-app product `remove_ads` in Play Console,
  Monetize, In-app products, at the price of the Tickalot one. The key
  matches `tickalot/src/ads/play-purchase.ts`.
- **Plugin** `@capgo/native-purchases`, a maintained Capacitor plugin for
  Play Billing and StoreKit, in place of the `expo-iap` Tickalot uses.
- **Flow** the lobby shows a "Remove ads" chip beside the banner. A tap
  starts the Play purchase. A bought or restored `remove_ads` saves a flag in
  `storage.ts`, hides the banner and skips the AdMob start in `admob.ts`. The
  app restores purchases at launch. The web build shows no chip.
- **Changes** `apps/games/src/game/purchase.ts` new, with a test,
  `apps/games/src/game/admob.ts`, `Lobby.tsx`, the 9 catalogs in
  `apps/games/src/game/locales/` and `i18n.ts`.
- **Left** Play Console takes no product before a build with the BILLING
  permission is on a track, so the build ships first, then `remove_ads` at
  A$2.99, the Tickalot price. `TODO.md` holds both steps.

### 2026-11-17 Kids mode without ads, and Remove ads

- **Why** the owner chose on 2026-11-17: Play stays at 13 and up, kids mode
  gets no personal ads, and the policy names the speech recognition. The
  `remove_ads` product needs a build with the billing permission first.
- **Kids mode** a room with kids mode on shows no banner at all, which is
  stricter than a child-directed tag: AdMob takes that tag only at start.
- **Policy** the Children section of `src/site/info.ts`, in English and
  Russian, says kids mode shows no ads and that the voice button uses the
  browser's speech recognition, which Chrome sends to Google.
- **Mic** `scripts/finish-build.ts` sends `microphone=(self)`, so the voice
  button works on the web.
- **Remove ads** as planned on 2026-11-13, with `@capgo/native-purchases`:
  `src/game/purchase.ts`, a chip in the lobby, the flag in `storage.ts`.
- **Release** build 2 goes to closed testing, then `remove_ads` at A$2.99.
- **Steps** this entry, then the code with its test, then the docs.

### 2026-11-28 Play production by itself, listing in 9 languages

- **Why** each Workbench Soft app ships its Play bundle each night through
  the Store release job of the workspace, `specs/store-autorelease.md`.
  Workbench Games was the last one uploaded by hand, with build 2 on
  production and an English listing.
- **Job** `.github/workflows/games-play.yml` builds a signed `bundleRelease`
  at 19:00 Sydney, on the cron lines `0 8 * * *` and `0 9 * * *`, and on a
  run by hand. Each cron line has its own concurrency group.
  `.github/scripts/play-due.sh` from keeppad cancels the line that isn't
  19:00 and skips a day with no change under `apps/games`.
- **Checks first** the job builds the commit of the last finished run of the
  `Games` workflow on `main`, and stops when that run failed.
- **Version code** `2 + github.run_number`, so the first run gives 3.
- **Upload** `workbench-soft/ci/actions/play-upload@main` sends it to
  `vars.PLAY_TRACK`, `production`, with What's New in 9 languages.
- **Runner** `ubuntu-latest`, since the repo is public.
- **Secrets** `GAMES_ANDROID_KEYSTORE_BASE64`,
  `GAMES_ANDROID_KEYSTORE_PASSWORD` and `PLAY_SERVICE_ACCOUNT_JSON` in
  `.github/secret-rotation.json`, copied from Bitwarden with
  `rotate-secrets.ps1 -FromVault`. The key alias is `upload`.
- **Listing** `apps/games/store/play-listing.json` holds the title, the short
  and the full description in `en-US`, `ru-RU`, `de-DE`, `fr-FR`, `es-ES`,
  `zh-CN`, `ja-JP`, `ko-KR` and `no-NO`, with the game names of the app
  catalogs. The Play Developer API sets them in one edit.
- **Left** a launch check of the bundle on an emulator before the upload.

### 2026-12-07 Word levels from the shared pool, slow letter hints, shared drawing tools

- **Why** the owner asked for guess the drawing to offer 3 words at a chosen
  level, with hard words from real C2 English and now and then a simpler one,
  from the same pool as Memoire. The word should open up bit by bit while the
  artist draws, up to half its letters. Both drawing games should use the
  drawing tools of the shared package.
- **How**
  - **Level** the host picks Easy, Medium or Hard in the lobby. Easy keeps the
    hand made lists of things to draw, in each of the 9 languages. Medium and
    Hard take nouns from `@workbench-soft/word-pool` in English and Russian:
    Medium aims at B2 with some B1 and C1, Hard at C2 with about 1 word in 5
    from C1 or B2. Another word language keeps the hand made list.
  - **Three words** the artist still picks 1 of 3, none used before in the
    game.
  - **Hints** the letters open evenly over the whole turn, up to half the
    letters of the word, so a 10 letter word shows 5 by the end.
  - **Drawing tools** `@workbench-soft/drawing-core` gives the line, arrow,
    rectangle and circle in both drawing games. Shift snaps a line to 45° and
    makes a square or a round circle. Alt draws from the centre.
- **Changes**
  - `apps/games/package.json`, `vendor/` the two shared packages.
  - `apps/games/src/shared/protocol.ts` the `difficulty` setting, `medium` by
    default. An old app sends none, and the room keeps the default.
  - `apps/games/src/server/word-source.ts`, `word-levels.ts` the pool, the
    level plan and the 3 choices. `guess.ts` the hint timing.
  - `apps/games/src/game/Lobby.tsx` the level picker, `i18n.ts` and
    `locales/` its labels and the arrow in 9 languages.
  - `apps/games/src/drawing/Board.tsx`, `shapes.ts` the shared geometry.
- **Steps** this entry, then the code with tests, then the docs.
- **Docs** `apps/games/docs/features.md`, `apps/games/docs/user-flows.md`,
  `apps/games/CHANGELOG.md`.

### 2026-12-09 iOS app on the App Store

- **Why** the owner wants each studio app live on Google Play and the App
  Store. Workbench Games ran on Play production only. App Store Connect had no
  app for `com.workbenchsoft.games`.
- **Bundle and record** the bundle id `com.workbenchsoft.games` (Apple id
  `VM8K4DRZ4S`) and an App Store Connect app with SKU `games`, primary
  language `en-US`, the listing in the 9 app languages.
- **Ads** a new AdMob iOS app `ca-app-pub-8598703460892343~7030083713` with
  the banner `ca-app-pub-8598703460892343/2014715703`. `Info.plist` takes the
  real app id. `ad-unit.ts` takes the real banner, so a release build shows
  real ads and a debug build keeps the test banner. The app asks for no
  tracking permission, so the App Store privacy answers say the data is not
  used to track.
- **Restore** App Review wants a way to restore a bought `remove_ads`. A
  "Restore purchase" button sits beside "Remove ads" in both apps. It says
  what it does while it runs and what it found, in 9 languages.
- **Languages** `InfoPlist.strings` in the 9 app languages holds the home
  screen name and lets the App Store list the 9 languages.
- **No tracking key** App Store Connect refused version 1.0 with
  `BINARY_INDICATES_APP_TRACKS_USERS`: `Info.plist` held
  `NSUserTrackingUsageDescription` while App Privacy says no tracking. The
  app calls no ATT request and the AdMob message is GDPR only, so the key
  and its 9 translations go, and the answers stay "not used to track".
- **Privacy manifest** `ios/App/App/PrivacyInfo.xcprivacy` lists the device
  id and the ad data the AdMob banner uses, not linked and not tracking.
- **Build** `.github/workflows/games-ios.yml` calls the shared
  `ios-simulator.yml` of `workbench-soft/ci`. It builds for the simulator,
  launches the app, and with `upload` on signs and sends the build to App
  Store Connect. The repo is public, so it passes the new `runner` and
  `ios_runner` inputs of the shared workflow (workbench-soft/ci#107) for
  `ubuntu-latest` and `macos-latest`. The secrets come from Bitwarden through
  `rotate-secrets.ps1`.
- **4.2 risk** App Review can turn down a wrapped site. The app holds the
  pages in its bundle, so the home screen and Kinetic Studio open and run with
  no network. The party games need the room server. The review notes explain
  both.
- **Changes**
  - `apps/games/ios/App/App/Info.plist`, `project.pbxproj`, the `*.lproj`
    folders and `PrivacyInfo.xcprivacy`.
  - `apps/games/src/game/ad-unit.ts` the iOS banner.
  - `apps/games/src/game/purchase.ts`, `RemoveAds.tsx`, `purchase-text.ts`
    the restore button and its texts. `common.tsx` loses the chip.
  - `.github/workflows/games-ios.yml`, `.github/secret-rotation.json`.
  - `apps/games/scripts/render-ios-images.ts` the iOS icon and launch screen
    from the games logo, in place of the Capacitor placeholders.
- **iOS product id** App Store product ids are unique across the account,
  and tickalot holds `remove_ads`. The iOS purchase is `games_remove_ads`
  (A$2.99 like Play, App Store id `6846001163`); Android keeps `remove_ads`.
  `owns()` accepts both ids.
- **Store scripts** `scripts/app-store/` writes the rest of the record
  through the API: `release.ts` the Games, Family and Word categories,
  content rights, age rating, free price, territories without China (a game
  there needs a licence) and the review notes; `iap.ts` the purchase with
  its 9 texts, price and review shot; `shots.ts` the 6.9-inch iPhone and
  13-inch iPad shots from `store/screenshots/`. `store/app-store-release.json`
  holds their data. `mise run app-store-setup` runs them.
- **Steps** this entry, then the code and the workflow, then the store
  listing, the build upload and the review.
- **Docs** `apps/games/docs/features.md`, `apps/games/README.md`,
  `apps/games/CHANGELOG.md`.

### 2026-12-09 Lobby module split

- **Why** the shared source line check blocks Pages and Paint service
  publication when the lobby grows past its previous size.
- **Changes** keep the lobby screen entry point and move the invite,
  settings and team selection into their own components.
- **Verification** check each file against the 100-line limit and run the
  Games checks. The lobby keeps the same controls and room messages.
