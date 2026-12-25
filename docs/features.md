# Features

The features of <https://workbench-soft.com>. The Memories site and the Langflip page have their own folders.

## Design catalog

Browse component contracts, variant support by platform, React API examples
and token values from the reviewed design snapshot. The catalog has direct
links in all nine site languages. Component pages let readers try the published
Web UI variants in light and dark themes and switch the reading direction.

Guide: [Design system catalog](https://workbench-soft.com/docs/design-system/catalog/).

## Kinetic local mission reset

Reset mission in the bottom-right corner restores the starting design and
camera after confirmation. Undo restores the saved design, not the camera.
Earned campaign progress stays intact.

Spec: [Mission reset](../specs/kinetic-mission-reset.md).

## Kinetic mobile workshop

Collapse mission goals to keep the title and progress in view. Parts opens in a
docked panel with search and available parts. The canvas stays visible with
Parts or Inspector open. Choose a tile, then tap the board
to place it. Tap a highlighted connection endpoint or choose among nearby
endpoints in Inspector. A two-finger camera gesture cancels an unfinished move.

Guide: [Kinetic editor panels](../apps/games/docs/kinetic-editor-panels.md).
Spec: [Kinetic mobile UX](../specs/kinetic-studio/mobile-ux.md).

## Kinetic game modes

The host of a shared room picks one of four modes. Free cooperation lets
everyone build at once. Specialist roles split tools between mechanic,
electrician and operator. Taking turns allows one building action per turn
on a server clock. Competition gives each player a separate machine for the
same mission, and the server checks and ranks every attempt. Rounds, roles,
turns and results survive reconnects and room restarts.

Spec: [Multiplayer modes](../specs/kinetic-studio/09-multiplayer-modes.md).

## Kinetic room rules

The owner of a private workshop chooses whether all editors or only the owner
may run the machine, reset the design and change the mission. The room enforces
the rules on the server and explains disabled controls.

Every member sees who changed what and when. The room keeps 8 named snapshots;
a restore warns everyone first and saves the replaced design. The owner can make
a member read-only, restore editing and hand ownership to another member.

Guide: [Shared rooms](../apps/games/docs/kinetic-collaboration.md).
Spec: [Collaboration core](../specs/kinetic-studio/collaboration-core.md).

## Kinetic tunnels, zones and doors in depth

In a spatial mission a tunnel runs in all three axes with four walls, and a
niche can sit in any of them, the ceiling too. No-build, build-only, gate and
hazard zones are boxes in depth. A door slides open while its switch is
pressed. Walls that hide the chosen part or the running ball turn see-through.
Chapter 11 ends with 8 missions in depth: a hill tunnel, a fan in a ceiling
niche, a fork into the depth, a window wall, gates in two planes, a weighted
door, a ball sorter and a one-ramp economy puzzle.

Guide: [Kinetic campaign](../apps/games/docs/kinetic-campaign.md).
Spec: [Walled challenges](../specs/kinetic-studio/15-walled-challenges.md).

## Kinetic Workshop Classics chapter

Chapter 13 of the campaign holds 15 long chain missions built from the W18
genre parts, with hints and texts in 9 languages.

Guide: [Kinetic campaign](../apps/games/docs/kinetic-campaign.md).
Spec: [Genre parity](../specs/kinetic-studio/16-genre-parity.md).

## Kinetic stretch and mirror parts

Walls, ramps, beams, tracks and conveyors take any length from 40 to 600 px
through end handles or the inspector, and can be mirrored.

Guide: [Kinetic genre parts](../apps/games/docs/kinetic-genre-parts.md).
Spec: [Genre parity](../specs/kinetic-studio/16-genre-parity.md).

## Kinetic genre goals and works-with cards

Missions ask to light, pop, blast, fill, reach, launch, hit, protect, balance,
break or cut. Library cards show which parts work together in a full-width detail view with looping, pausable previews.

Guide: [Kinetic genre parts](../apps/games/docs/kinetic-genre-parts.md).
Spec: [Genre parity](../specs/kinetic-studio/16-genre-parity.md).

## Kinetic pipes, containers and fragile targets

Balls roll through pipes and bends, land in buckets and baskets, and break
aquariums, vases and cages. Special balls, a scatter bumper and a trapdoor
add new chains.

Guide: [Kinetic genre parts](../apps/games/docs/kinetic-genre-parts.md).
Spec: [Genre parity](../specs/kinetic-studio/16-genre-parity.md).

## Kinetic toys and surprise mechanisms

Scissors cut ropes, needles and spinning gears pop balloons, and belt-wound
boxes spring open. A wind-up toy drives for 5 seconds, and a kettle on a flame
whistles a signal.

Guide: [Kinetic genre parts](../apps/games/docs/kinetic-genre-parts.md).
Spec: [Genre parity](../specs/kinetic-studio/16-genre-parity.md).

## Kinetic nails, planks and loose wheels

A nail pins a loose plank or wheel where you put it, and the part turns
freely. Planks stretch into seesaws of any length, and ropes tie to their ends.

Guide: [Kinetic genre parts](../apps/games/docs/kinetic-genre-parts.md).
Spec: [Genre parity](../specs/kinetic-studio/16-genre-parity.md).

## Kinetic workbench camera

Fit All frames the mechanism and mission targets, including on compact screens
where a wide build needs an overview below 15% zoom. In 3D, material finishes
make wood, metal, rubber, glass and foam easier to distinguish; wooden crates
have visible panel seams and bracing. The 2D view uses matching matte and
polished finishes across the whole catalogue, including stretched parts, and
crate previews show the same panel construction. Ctrl-click the compass or use
Reset orientation in the 3D view menu to reset rotation while retaining zoom and pan.

Guide: [Workbench camera](../apps/games/docs/kinetic-editor-camera.md).
Spec: [Kinetic editor experience](../specs/kinetic-studio/04-experience.md).

## Kinetic on a phone

Pick a part from the narrow strip, see where it fits, and lift your finger to place it. Rotate and delete stay beside the selected part. To connect parts, press Connect parts, tap one, then a matching one. Goals fold away to free the board. The room and the local project keep the design when
the phone turns or the app goes to the background.

Spec: [Mobile editor](../specs/kinetic-studio/mobile-ux.md).

## Kinetic saved part groups

Right-click selected parts to group or ungroup them. Use **Saved groups** to
select an assembly, and **Edit one member** to transform a part within it.
Group membership survives reopening local projects and shared rooms.

Guide: [Selection and groups](../apps/games/docs/kinetic-editor-groups.md).
Spec: [Persistent part groups](../specs/kinetic-studio/persistent-groups.md).

## Kinetic campaign map

The curated campaign shows ten chapters with verified completion counts and
an overall progress bar. Select a chapter to filter the mission cards; All
chapters clears only the chapter filter. Generated and unverified imported
results do not count towards curated completion.

Spec: [Campaign UX and progress](../specs/kinetic-studio/03-campaign.md).

## Kinetic local projects and progress backups

Kinetic's inspector includes Local projects and Progress backups.
Players can name, reopen, rename, duplicate and export local projects.
Confirmed deletion removes the project and its local run together.
Revision history restores an earlier design as a new saved revision.

Offline preparation caches the application files for the displayed build.
A room that cannot connect opens an empty local workshop, publishable online later.
A room over its daily write quota says the service is busy until 00:00 UTC.
Local play uses the shared physics engine and restores compatible saved runs paused.
Progress files preserve mission versions and merge personal results after a preview.
Imported results remain unverified; room credentials and permissions stay out of exports.
Browser storage removal can erase local data, so the interface offers export.
Progress stays on the device with no profile or registration; guest profiles, publication and community were removed with their data.
Leaving the page or pausing the app saves a running local attempt and reconnects on return.
Owners can list unused invitations and cancel one link without revoking the others.

Guide: [Local projects and recovery](../apps/games/docs/kinetic-local-projects.md).
Spec: [Kinetic persistent progress](../specs/kinetic-studio/10-persistent-progress.md).

## Kinetic first-run choices

Choose guided practice, campaign, an empty workshop or an editable mechanism
sample. Help reopens the chooser; explicit project and invitation links bypass
it. A failed new workshop leaves the previous design intact.

Guide: [guided practice](../apps/games/docs/kinetic-tutorial.md).
Spec: [first-run experience](../specs/kinetic-studio/first-run-experience.md).

## Kinetic sound mixer

The Sound inspector provides local master, effects and music levels, a quiet
preview and Retry. Audio starts muted and requires a gesture after reload;
pause, reset, disconnect and background transitions release active sounds.

Each of the five authored campaigns rotates its own selection of the 48
soundtrack recordings, without overlap between campaigns. The main menu and
free workshop retain their playlists. Music continues within a campaign and
fades when the player changes campaigns. The note button and music slider
remain available without opening settings.

Guide: [sound](../apps/games/docs/kinetic-audio.md).
Spec: [Kinetic soundtrack](../specs/kinetic-studio/soundtrack.md).
Spec: [Kinetic experience](../specs/kinetic-studio/04-experience.md).

## Kinetic friction clutches

Light and heavy passive clutches limit torque per belt and slip when overloaded.
Free workshops expose the torque setting; authored missions keep fixed settings.
Disengagement lets the receiver coast. Temperature and wear are not simulated.

Guide: [friction clutches](../apps/games/docs/kinetic-friction-clutches.md).
Spec: [Kinetic mechanisms](../specs/kinetic-studio/02-mechanisms.md).

## Continuous improvement

The Agent Skills project panel explains eight hourly ChatGPT audit directions, from design and accessibility to security and quality. The tasks prioritize unfinished pull requests and specification requirements, then audit completed features. Each delivery refreshes main, reviews the updated change and verifies checks and release. Limits and unverified work remain visible.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

Paint V3 rollout contract: [paint-shared-v3-rollout](../specs/paint-shared-v3-rollout.md).

## Hero

- **What it does** names the studio and what it builds, with a button that starts an email and counts of projects, features, lines of code and platforms.
- **Where** the top of the home page. A WebGL2 shader draws a moving grid terrain behind the text, and the pointer tilts it.
- **Limits** a browser without WebGL2 shows a still gradient. The terrain stops while the hero is off screen and under reduced motion. The lines of code come from the same count as the Engineering section.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Engineering

- **What it does** shows how the studio builds software: live numbers about the code, a card per topic (code, tests, specs, docs, coding agents, tools) and the stack table.
- **Where** the Engineering link in the header, section 04.
- **Runner enrollment** a callout links to `/runners/` for Windows and macOS setup commands. Only active Workbench Soft organization members can register runners after the owner enables enrollment. The callout and the runner guide are translated into all 9 site languages. The guide preserves the same copyable commands, status feedback and membership warning in each locale.
- **Numbers** lines of code, source files, functions, types, tests, modules, files under 100 lines, the median file, specs, doc pages, commits and merged PRs in 30 days, and lines per language.
- **Limits** without the `CODE_STATS_TOKEN` secret the build skips the count and the numbers stay hidden, the hero lines of code too. A local build without `src/data/code-stats.json` hides the numbers.

The technology catalog groups product frameworks, data services, media libraries and delivery tools. Each entry explains its use and why it fits. It names other options and links to a project with more context. The catalog is available in all 9 site languages.

Below the technology catalog, open the project library index and choose a project. The dated snapshot lists direct dependencies and development tools declared in available manifests.

Spec: [engineering](../specs/engineering.md).

## Services

- **What it does** lists the kinds of work a client can order. Each card links to the projects that show that work.
- **Where** the Services link in the header.
- **Limits** the cards hold no prices.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Projects

- **What it does** gives each project a panel: its icon, what it does, its screenshots, the platforms, the stack, links and each of its features.
- **Where** the Projects link in the header. The index above the panels jumps to a project and shows its feature count.
- **Groups** the panels sit in 5 groups: apps for people, tools for developers, development for clients such as Aspiration Style, the site of Maria Shilova, internal studio tools such as Archon, and the archive. Chips show one group or all.
- **Folding** a click on a group title folds or opens it. Internal studio tools starts folded, and a chip, an index link or a search pick opens the group of its project.
- **Open source** a project with a public repo carries an Open source mark and a Source code link to that repo.
- **Guides** projects with published Markdown guides link to them directly. Guides and their index are available in all nine site languages; the language picker stays on the current guide. The documentation index lists every published guide. The Workspace guide describes the existing local format hook and the planned API formatting and scoped lint rollout.
- **Screenshots** a strip under the text scrolls sideways. A click opens the full image.
- **Features** one line each, the name then the text, in two columns. The first 6 show, and Show all opens the rest.
- **Source** each project lists the headings of its repo's `docs/features.md`, as a feature or a group title.
- **Agent context** the Agent Skills, Archon and private-skills panels explain the shared rule and skill catalogs. All nine languages include matching architecture details.
- **How it works** a click on a feature opens one or two sentences on the modules and data behind it.
- **How it is built** a folded block under the features gives the parts of the project and the job of each, the data flow step by step, and the projects and services it talks to. A project link scrolls to that panel. Below them, 8 short lists describe the system: scale and limits, data, interfaces, reliability, security and privacy, performance, build and release, and the trade-offs.
- **Limits** links go to the public sites, the install pages and the releases page. The other code repos are private. A project with no icon shows its code on a tile, and one with no screenshots shows none.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md). How it is built: [architecture-pages](../specs/architecture-pages.md).

## Games menu

- **What it does** takes the visitor to the party games from any part of the page.
- **Where** Games in the header, on a phone too. It lists all games, Guess the drawing, Drawing telephone, Clue duel and the Workbench Games panel.
- **Limits** the games open on games.workbench-soft.com. The list comes from the links of the games project in `src/data/projects.ts`.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Tools menu and Paint Studio

The drawing viewport has a persistent dashed outline and a labeled photo-drop cue in the status bar, including when a project is open or restored. A fresh blank canvas also shows a clickable, keyboard-accessible photo drop hint, and the viewport highlights file drags without blocking the existing artwork. Drop image files onto the drawing area to choose **New layer** or **Replace all**. A blank, single-layer white or transparent canvas is replaced directly. Each successful import is undoable; replacing creates a new Recent project with the original filename and preserves the previous artwork in history. On supported desktop browsers, local photo admission allows up to 50 megapixels (16384 pixels per side), including Nikon D850 full-size JPEG files. Shared projects retain their existing limits and allow single-image layer imports only. See the [Paint guide](../src/pages/docs/paint.md#work-with-layers).

The canvas works from the keyboard. The arrows move a visible target, Shift makes the step one pixel, Enter clicks or starts and finishes a stroke, and Escape cancels it. Space with the arrows pans the view. Spec: [Paint accessibility](../specs/paint-accessibility.md).

Shared Paint room reconnection retains persisted, completed raster strokes while offline, merges remote changes with the local Yjs outbox, and starts a new connection when an older state request is cancelled. See [offline stroke recovery](../specs/paint-offline-strokes.md). End-to-end physical-device acceptance remains open.
The authenticated local-service browser test derives the exact combined raster from disjoint offline and online peer edits before reconnecting. Both clients must match that independent digest after reconnecting, with durable acknowledgement and an empty persisted outbox.

Development: the [professional color correction foundation](paint-color-correction-foundation.md) provides shared Auto/manual engine primitives and [advanced correction tools](paint-color-correction-advanced.md), including [scope and white-balance calculations](paint-color-correction-scopes.md) with individually validated gray-picker samples; the [React panel](paint-color-correction-panel.md) connects to [local layer correction](paint-color-correction-local.md), with cancelable worker Auto analysis, a draggable 50% divider with Before and After labels, automatic backlit foreground recovery, five photo styles with local contrast and noise reduction, strength from 0% to 200%, automatic contrast and saturation adjustments for muted or overly vivid photos, an always-active draft without a redundant enable switch, bounded proposals, conservative cast confidence, calibrated relative white balance, neutral-color protection, sampled channel-headroom protection for exposure, white balance and vibrance, and backlit shadow recovery, worker-rendered live comparisons with stale-frame suppression, validated worker replies with consistent coverage metrics and latest-only CPU fallback, bounded full-resolution scope accumulation, layer/selection/composition target adapters and a cancellable real-session measurement capability (canonical source integration; generated bundle verification pending), selected-area Auto/manual correction with validated feather masks, re-editable adjustments, an editable ordered adjustment stack (add, duplicate, reorder, remove), lazy full-resolution rendering and local project/history persistence. Full P25 delivery and independent acceptance remain open. The [W07 photographic review](paint-auto-photographic-review.md) records the revised Auto calibration for high-key, dark and already balanced scenes.
Paint has Smart select with a Fast mode for text, logos and line drawings and an AI mode for photos. Fast mode takes a whole line drawing from one click, also when its strokes do not touch. Measurements: [Smart select quality](paint-smart-select-quality.md).

Paint adds an undoable Tilt Shift effect to visible, unlocked raster layers in local projects. The sidebar preview has controls for blur and the position, width and angle of the sharp band. Spec: [Paint Tilt Shift](../specs/paint-tilt-shift.md).

Paint has a Retouch group in the tool palette: Smudge, Spot healing, Healing brush, Clone stamp, Smoothing, Dodge and Burn. Size, Strength and Feather control each stroke. Strength starts at 15% for Dodge and Burn and at 50% for the others, until you set it. Smoothing with a brush over 16 px evens blotches and leaves the pores, and a smaller one softens fine grain. Range limits Dodge and Burn to shadows, midtones or highlights. Healing brush and Clone stamp each keep their own source, picked with Set anchor, a tap, or Alt/Option + click. Aligned keeps the Healing brush offset between strokes, and each stroke is one undo step on the active raster layer of a local project. Each tool, group and hint in the palette follows the browser language, and so do the settings, the layer controls, the dialogs, the shared projects and the status messages. Spec: [Paint retouching](paint-retouch.md#r06-delivery-plan-2026-12-17).

Paint reshapes visible, unlocked raster layers in local projects with Liquify. It opens from the Retouch group or the sidebar, and its preview has Push, Pucker, Bloat and Reconstruct, brush size, strength and soft edge, a comparison with the original, zoom and a keyboard brush. Apply is one undo step. Shared rooms in production do not support it yet. Spec: [Paint Liquify](paint-liquify-dirty-bounds.md#r024--r06-user-facing-inspector-plan).

Development: the [professional color correction foundation](paint-color-correction-foundation.md) provides shared Auto/manual engine primitives and [advanced correction tools](paint-color-correction-advanced.md), including [scope and white-balance calculations](paint-color-correction-scopes.md) with individually validated gray-picker samples; the [React panel](paint-color-correction-panel.md) connects to [local layer correction](paint-color-correction-local.md), with cancelable worker Auto analysis, a 50% split preview on first open at the top of the sidebar, automatic contrast and saturation adjustments for muted or overly vivid photos, an always-active draft without a redundant enable switch, bounded proposals, conservative cast confidence, calibrated relative white balance, neutral-color protection, sampled channel-headroom protection for exposure, white balance and vibrance, and backlit shadow recovery, worker-rendered live comparisons with stale-frame suppression, validated worker replies with consistent coverage metrics and latest-only CPU fallback, bounded full-resolution scope accumulation, layer/selection/composition target adapters and a cancellable real-session measurement capability (canonical source integration; generated bundle verification pending), selected-area Auto/manual correction with validated feather masks, re-editable adjustments, an editable ordered adjustment stack (add, duplicate, reorder, remove), lazy full-resolution rendering and local project/history persistence. Full P25 delivery and independent acceptance remain open. The [W07 photographic review](paint-auto-photographic-review.md) records the revised Auto calibration for high-key, dark and already balanced scenes.

[Tagged image color fidelity](paint-color-correction-local.md#tagged-image-color-and-png-output) preserves ICC-tagged PNG, JPEG and still WebP sources opened as documents or imported as layers. Transparent PNG exports use the working canvas's sRGB color and alpha.

The Tools menu opens Workbench Paint and the online tools directory. Paint supports brush, pencil, eraser, clone stamp, shapes, text, selections, a raster layer stack and image export. A complete [Paint Studio guide](../src/pages/docs/paint.md) explains editing, viewport controls, project files, free local inpainting, browser-based AI upscaling and private Gemini generative fill. Object lift uses bounded smooth repair without loading textured donor search. Cancel releases the current Inpaint reservation immediately, even during module loading, without canceling newer shared edits. Private Gemini discards superseded replies and lets the user retry invalid responses with the original mask and artwork. Inpaint loads generation only after capturing the selected crop and loads private seam processing before sending a Gemini request. Inpaint generates a bounded before/after comparison before applying a result; cancel or Escape leaves artwork and history unchanged. Local repair uses an exact, low-allocation path for uniform backgrounds before falling back to the existing texture and smooth reconstruction. Public guide: <https://workbench-soft.com/docs/paint/>.
The optional floating Inpaint fallback loads its drag adapter only when requested, keeping that code out of the editor's startup bundle.

The [offline cutover check](paint-react-cutover.md) verifies that a locally saved project retains its pixels and Undo and Redo after a cold browser and loopback server restart.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Sites menu

- **What it does** opens any site the studio hosts, ours and our clients'.
- **Where** Sites in the header, beside Games. It lists each project site by the project name, then Our clients with Aspiration Style, the site of Maria Shilova, and Alina Photography.
- **Limits** a project shows when its first link is a page we host. Client sites sit in `clientSites` of `src/data/studio.ts`.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Search

- **What it does** finds a project or a feature by any word of its name or text, then scrolls to it and lights it up.
- **Where** `Ctrl+K`, `Cmd+K` or `/`, and the Search buttons. The arrow keys move through the results, and Enter opens one. A feature behind Show all opens its list first.
- **Limits** words in the language of the page, up to 40 results.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Languages

- **What it does** shows the whole page in English, Russian, German, French, Spanish, Chinese (Simplified), Japanese, Korean or Norwegian Bokmål.
- **Where** the globe button in the header opens a menu with each language in its own name. English sits at `/`, the others at `/ru/`, `/de/`, `/fr/`, `/es/`, `/zh/`, `/ja/`, `/ko/` and `/nb/`.
- **Search engines** each page names the other 8 as `hreflang` alternates, and `sitemap-index.xml` lists all 9.
- **Limits** app, stack and platform names stay in English. The page doesn't follow the browser language on its own. The Memories site, the Langflip page and the games keep their own languages.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Process and contact

- **What it does** shows the 4 steps a project goes through, then the order form.
- **Where** the Process and Contact links in the header.
- **Limits** see Order form.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Order form

- **What it does** the Contact section is a form: what to build, an email for the reply and an optional name. Send posts it from the site to the studio inbox. The studio address with a Copy button sits under it as a backup.
- **Where** the Order an app button in the bottom right corner, Start a project in the hero, Contact in the header, and any `#order` or `#feedback` link.
- **Limits** the main site only. FormSubmit carries the order, and the first post from a new address waits for its activation mail.

Spec: [feedback](../specs/feedback.md).

## Motion and access

- **Scroll** blocks rise in as they enter the screen, and a bar at the top shows how far the page has scrolled.
- **Reduced motion** the system setting turns off the shader motion, the headline decode, the counters and the reveals.
- **Keyboard** a skip link jumps to the projects. Each button and link shows a focus ring.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Langflip page

- **What it does** names what people search for, переключатель раскладки and аналог Punto Switcher, says how the fix works, and answers 5 questions in a FAQ that search engines read as `FAQPage` data.
- **Where** `/langflip/`, in Russian, from the Download link of the Langflip panel on the home page. `sitemap-index.xml` lists it.
- **Limits** no 1200×630 image yet, so a shared link shows text alone. The page is a static file in `langflip/`, outside the Astro build.

Spec: [workbench-soft-site](../specs/workbench-soft-site.md).

## Sky Altar astrology

- **What it does** articles on the 12 zodiac signs, the Sun, Moon and rising signs, the planets, the 12 houses, the major aspects, the elements and modalities, compatibility for each sign, the Chinese zodiac and numerology. Each one links to the Sky Altar app and to related articles.
- **Today** `/skyaltar/astrology/today/` works out the Sun's and the Moon's signs in the browser, highlights the Sun's sign in ice blue and the Moon's in silver, keeps the reader's own sign in rose at the top, the same colours the Sky Altar sky uses, and gives each sign a tip that changes each day.
- **Where** `/skyaltar/astrology/` in English and `/<code>/skyaltar/astrology/` in the other languages.
- **Ads** marked AdSense slots before the 3rd section and after the article. They stay empty until `PUBLIC_ADSENSE_CLIENT` and `PUBLIC_ADSENSE_SLOT_ARTICLE` are set.
- **Limits** each page says astrology is a cultural tradition, not a science, and gives no medical, money or life advice.

Spec: [skyaltar-astrology](../specs/skyaltar-astrology.md).

## Testers page

- **What it does** tells a tester how to join the closed tests of the 16 Android apps: why Google needs 12 testers for 14 days, the steps, and a "Join the test" and an "Install" link for each app.
- **Where** `/testers/` in English and `/<code>/testers/` in the other languages. The welcome message of the `workbench-soft-testers` Google Group links to it.
- **Limits** the page can't tell which apps Google still reviews, so one line covers the "App not available" case for all of them.

Spec: [testers-page](../specs/testers-page.md).

## Kinetic mechanical parts

Open Parts in a free workshop to find cylinders, hollow rings, off-centre
weights, curved chutes, funnels, tunnels, corners and the one-way shelf.
Braking surfaces and spring bumpers change how cargo slows or rebounds.
Add swing doors, pendulums and counterweighted levers to redirect loads.
Use a flywheel to carry motion or a ratchet pulley to prevent backdrive.
Domino tiles transfer impacts, rocker switches send signals as they tip,
and directional air jets or metal repellers steer loose cargo. A cam and
follower turn rotation into lift. Cycling slides reverse at their travel
stops, and a compact conveyor fits smaller builds. A conveyor runs as a
loop: its top carries objects forward and its underside carries back what
presses on it. Pulley blocks trade
travel for lifting force, slack blocks let a weight drop before the rope
tightens, spring catapults throw cargo when a signal releases them, chain beads link into an articulated chain that swings and strikes, and preloaded springs pull or push at the start
of a run. Catch or sort cargo with baskets and sizing slots. A finish beam,
scale, counter, flag, bell or gong can mark an arrival. Toy carts push
cargo, clockwork runs down, mice follow toy cheese, and spring jumpers
launch when they have support. Belt runners turn a belt from a squirrel
wheel, a mouse motor, a running drum, a windmill or a hand crank. A belt
generator sends a signal while it turns, and belts slip under overload.
A belt reaches at most 480 px between pulley centres.
Household electrics run from a wall socket that a hit or a click
switches: a power strip feeds a desk lamp, a toaster, a vacuum cleaner,
a kitchen mixer and an electric motor. A rope jerked on the desk lamp's
pull cord switches it, and a lit lamp shines a mirrorable beam that light
sensors see.
Animals see along straight lines. A mouse runs to cheese and away from
a cat, and fits through gaps the cat cannot. A cat catches the mouse
cartoon style, runs from fast objects and walks to open food. A
pedestrian walks on and turns at walls. A monkey on a bike pedals its
belt while it sees a banana, a jerk on a rope opens a curtain, and a
lizard flicks objects up and forward.

Air pushes and heats. Bellows puff a visible jet when something lands
on them, a
flame under a hot-air balloon lifts it, and a whistling kettle jets steam
from its spout. A flow that stays on a candle blows it
out.

Light beams run from a laser, a flashlight or a sun window. Mirrors
reflect them, a prism splits them, and a magnifier focuses sunlight to
light a fuse. A light sensor sends a signal and a solar panel gives
power while a beam hits it. In a spatial design the beams run in depth
too: a mirror turned in depth sends light out of the plane, and the 3D
editor draws every beam.
The mission selector includes a workshop exercise for each new part.

Some missions change the world itself. Gravity runs from 0 to 2 g and air
density from 0 to 2 times the usual, so a blower can lift a ball in light
gravity and a balloon carries more in dense air. Fans, bellows and
steam blow harder in dense air and softer in thin air. The mission panel names
the conditions, and replays and the server use the same values.

Fire and blasts come in cartoon style. A candle burns for the whole run,
a match lights on a hard knock, a fuse carries its flame to the far end,
and a flint throws a spark. Dynamite goes off from fire or from a plunger
detonator, a powder keg throws a wider blast, nitro goes off on a hard
knock, and a lit toy rocket pushes along its nose. A blast pushes nearby
parts, breaks brick and plank walls, and lights other charges in reach.
Reduced motion keeps the flames still and drops the flash.

A cannon fires one heavy ball when a flame reaches its touch-hole or a
HIGH input arrives, and kicks back as it fires. A toy gun fires a marble
when the rope on its trigger goes taut. The inspector sets the muzzle
speed and the elevation. A spring glove punches out on HIGH and pulls
back on LOW, and a latch hammer swings down once its latch opens. What a
shot, glove or hammer touches counts as hit for mission goals.

Spec: [Kinetic mechanisms](../specs/kinetic-studio/02-mechanisms.md),
[genre parity G01, G02, G03 and G12](../specs/kinetic-studio/16-genre-parity.md).

## Paint P26 retouch stroke efficiency

A retouch brush set to zero strength leaves pixels and selection unchanged without reading a raster patch. Spot Healing, Smoothing and Dodge/Burn reuse the same bounded adapter; this does not represent final P26 device acceptance.

## Songfactory catalog authoring

The internal Songfactory catalog can draft a new song from an idea or short story, optionally guided by a reference song without copying its lyrics. A style picker can use another catalog song, a saved named style or an AI-suggested style. Draft creation does not spend Suno credits; generating takes remains an explicit action.

The lyric Issues card separates errors from warnings, groups findings by category, supports Russian and English, preserves the editing draft and keyboard focus while filtering, and selects the exact words from Go to line. Check all resumes interrupted runs, rechecks missing or outdated review reports newest first, and saves per-run counts. Older reports without bilingual data are identified rather than silently translated.

Spec: [Song catalog](https://github.com/workbench-soft/songfactory/blob/main/specs/song-catalog.md).

## Kinetic spatial workshop

The true 3D workshop supports drawing supported parts across XY, XZ and YZ work planes, surface/socket picking, depth and exact-coordinate controls, and a preview that shares geometry with the physical collider. A stroke commits as one undoable operation; camera orbit preserves its draft. The spatial signal set includes the server-authoritative six-tick Pulse button, SET/RESET latch, timers and snapshot recovery for in-progress signals. Unsupported catalogue parts remain unavailable in spatial mode.

Guide: [Kinetic spatial workshop](../apps/games/docs/kinetic-spatial-workshop.md).
Spec: [Spatial workshop](../specs/kinetic-studio/15-spatial-workshop.md).
