# Changelog

## Unreleased

- **SongCatcher** The app page and privacy policy explain both wake phrases and how to resume listening after updates.

- **Paint drags in Firefox:** releasing a canvas drag over a tool no longer presses the tool.
- **Paint heading on narrow phones:** a screen reader finds the main heading again on phones up to 400 px wide, such as most iPhones.
- **Each library explained:** 50 new texts in the Engineering section say what a library does and what it costs. A tap on a package name opens its text.
- **Library index of 26 December:** the Engineering section lists 38 projects, Media Organizer among them. About half of the package names now open the text that explains them.
- **Paint shared rooms open again after a crash:** a reopened tab waits up to 5 seconds until the browser frees the room from the closed tab. Before, it could open a local project instead.
- **Accessibility tests of the site** each test that draws a Paint panel also checks the panel for accessibility. CI checks that no such test is missing in `src`.
- **Консенсус акций gives one weighted answer:** its page describes the week, the month and half a year, the three sources and up to 5 addresses.
- **Консенсус акций counts about 30 investment houses:** its page names AZRI as the source of the forecasts.
- **Консенсус акций among the client programs:** a Telegram bot that sends one daily answer per Moscow share. The Engineering catalog lists the Telegram Bot API.
- **Smoothing in Paint keeps the pores:** a large brush evens out blotches on skin. Before, it blurred the pores and left the blotches.
- **Paint shared rooms, version 3 test:** a room connects again by itself after the network was away. Before, it waited for a press on Reconnect.
- **Dodge and Burn in Paint start gently:** Strength starts at 15%, so the first stroke looks natural on skin. A strength you set stays.
- **Dodge and Burn in Paint end evenly:** the end of a stroke is no longer stronger than the rest.
- **Spot healing in Paint keeps the pores:** a tap on real skin leaves its fine texture. Before, larger spots turned into a smooth, blurry disc.
- **Paint Liquify opens without a jump:** the photo stays in place while the settings appear, so the first push lands where you aim.
- **Paint keeps see-through photo colors in new Chrome and Edge:** a picture with a color profile looks the same after you reopen the project. Before, half-transparent pixels could change by 2 levels.
- **KeepPad and Memories:** the projects describe the Russian speech model and the recording in a journal. The Engineering catalog lists GigaAM v3.
- **Paint Upscale starts with the fast model:** General v3 is now the first choice. It kept the shapes of our 6 test photos at least as well as Photo x4plus, and takes seconds without a GPU, not minutes.
- **Paint Upscale of transparent pictures:** the outline of a logo, a cutout or a line drawing without a background comes out sharp. Before, only the colors got sharper and the outline stayed blurry.
- **Paint AI upscale in Firefox and Safari:** Save PNG keeps the exact colors of see-through pixels. Before, they could change by 2 levels.
- **Paint side panel in Safari:** a list with a long option no longer lets the panel scroll sideways.
- **Paint drags in Safari:** a stroke or a selection that leaves the canvas no longer selects the text of the panels.
- **Paint keyboard focus in Safari and Firefox:** after a click on a button, a closed dialog gives the focus back to that button in Safari. In Firefox, Tab scrolls to a control that shows only its edge.
- **Paint speaks your language in the side panel:** the settings, tool guides, layer controls and status messages follow the browser in 9 languages. A visitor loads only their own language.
- **The Paint guides name the buttons as you see them:** the 8 translated guides used English names for controls that the editor now translates.
- **Liquify is in the Retouch group:** the tool palette of Paint opens it next to Smudge, and the entry in the sidebar stays.
- **Shared Paint projects speak your language:** sharing, joining, invitations, members, versions and the room status follow the browser in 9 languages.
- **Paint dialogs speak your language too:** New, Export, Inpaint, Upscale, Recent and the list of shortcuts follow the browser, and so do the header and the status bar.
- **Memories:** the page and the guides use the new tab names, Memories, Months and Trips. They describe Share in the photo view, the frame on the last opened photo and the slider for the time on the phone. The privacy policy says when the phone copy goes.
- **Paint says what a command did:** Undo, Redo and the selection commands show their result in the status bar, and a screen reader also hears the zoom and the new place of a layer. In 9 languages.
- **Paint texture repair:** Local repair (texture) no longer copies a nearby object, such as teeth onto a cheek. It looks over the whole area for a patch that fits, and uses the smooth repair when there is none.
- **Paint Smudge:** the trail is smooth. Before, a big brush left copies of what it had picked up, such as 4 pairs of eyes on a face.
- **Paint Smart select, AI mode:** a click selects the whole object more often, such as a motorcycle and not only its tank.
- **Draw in Paint from the keyboard:** on the canvas the arrows move a target, Enter clicks or starts and finishes a stroke, and Escape cancels it. Space with the arrows pans.
- **Paint Smart select:** one click in Fast mode takes a whole line drawing, also when its strokes do not touch. A click in the middle of a thick letter or a button works too. Before, such a click could take part of the drawing or fail.
- **Paint color correction:** the preview follows a moving slider at 41 to 60 frames per second on a laptop. Before, it skipped most frames at times and flashed the uncorrected picture between them.
- **Paint tools in 9 languages:** each tool and group in the palette follows the browser language, and a screen reader hears the right language.
- **Paint with a screen reader:** Layers, Properties, Alignment and Selection are headings, the canvas has a role, and the zoom button tells its level.
- **Paint keyboard focus:** a dialog scrolls to the control that Tab reaches. When Undo, Redo or a layer button turns itself off, the next button takes the focus. Before, the keyboard went back to the start of the page.
- **Paint on touch screens:** each button, slider, field and checkbox is at least 44 px in both directions, in the editor and its dialogs. Layer buttons were 30 px and sliders 16 px high.
- **Paint in a narrow window:** Export stays on the screen. Between 851 and 1120 px, or with large text, it was past the right edge and could not be reached.
- **Phones at 320 px:** the language button stays on the screen in Russian and German, and long words break at 200% text. Before, the page scrolled sideways by up to 138 px.
- **Design catalog:** it shows Web UI 0.34.0, with live examples of the date picker, empty state, list row, panel, popover, sheet, toast, context menu, chips and contextual toolbar in 9 languages. A check compares the live catalog with its source after each deployment.
- **Paint corrections and Liquify:** Reset, Cancel and Apply use the shared 44 px button, like the other Paint dialogs. Apply is gold once there is a change.
- **Paint soft selections in Safari:** the soft edge has the width that Feather shows, as in the other browsers. Before, it was too wide, most of all at small values.
- **Order form in the light theme:** the fields are light and their hints are readable. They were grey, with a hint contrast of 1.4 to 1.
- **Studio site buttons:** Send the order, Copy and Show all use the shared button. Each is at least 44 px high. Copy was 22 px and Show all 32 px.
- **Foldwell:** the simple file explorer has its app page with the download in 9 languages, a privacy policy for the stores, and smbj in the technology catalog.
- **Songfactory accounts** the project tells that each musician posts from their own TikTok, YouTube and RUMEDIA account, in 9 languages.
- **Songfactory reels** the Reel feature and its architecture note name the 2 kinds of video, a looping background and a full clip with a plot and lip sync, in 9 languages.
- **Lumiere Player page:** the page describes Filter this list, which narrows an open list by the words you type. The text is in all 9 languages.
- **Paint contrast:** field borders and the canvas focus ring are easier to see. In the high contrast mode of Windows, the active tool and the active layer stand out.
- **Paint at 400% zoom and on phones:** the page scrolls when the window is too short, so the canvas and each control stay reachable. On phones the header takes two rows. Before, it took three, and at 400% zoom the canvas had no height.
- **Paint saved projects:** a saved project reopens with the same colors in Chrome, Edge, Firefox and Safari. Before, translucent artwork changed color in Firefox and Safari. An edit made while the file is being written stays marked as unsaved. A few pixels of a rotated translucent layer can still change in Safari.
- **App Store links:** Consdr, Property Trends and SpotTheCam open on the App Store. Before, the links led to a missing page. Consdr and Property Trends also list iOS as a platform.
- **Paint recovery:** a project with a damaged Undo or Redo step opens with its artwork and each readable step. The damaged project stays in Recent. Before, it could not be opened.
- **Paint in two tabs:** a project open in two tabs keeps both results. The second tab saves its work as a separate copy and says so. Before, the last save replaced the other tab's work.
- **Paint project files:** a save fails with an error and keeps the project unsaved when the browser cannot encode a layer. Before, Paint wrote a broken file and reported success.
- **Engineering:** a localized catalog shows where the studio uses each technology, why it fits and what alternatives could serve the same job.

- **Paint healing tone:** a Healing brush stroke matches the skin as it was before the stroke. Before, a full-strength stroke could leave a patch brighter than the skin around it.
- **Paint healing source:** Healing brush and Clone stamp each keep their own source, and Undo no longer clears it. Aligned keeps the Healing brush offset from stroke to stroke.
- **Paint exact colors:** drawing, filling and moving translucent artwork keeps the same colors after Undo and Redo in Chrome, Edge and Firefox.
- **Paint tonal range:** Dodge and Burn have a Range setting that limits a stroke to shadows, midtones or highlights. All tones stays the default.
- **Paint guides:** each of the 9 Paint guides has a Retouch section that explains the tools, their sliders and how to pick a source.
- **Paint healing source:** Healing brush picks its source with Set anchor or a tap, like Clone stamp. Before, it could not get a source and every stroke failed.
- **Paint retouch settings:** retouch tools show Size, Strength and Feather. Strength starts at 50%, and 0% leaves the image unchanged.
- **Paint retouch tools:** the palette has a Retouch group with Smudge, Spot healing, Healing brush, Clone stamp, Smoothing, Dodge and Burn, named in nine languages. The editor now ships the color module these tools load.
- CI: run the existing site discovery and runner browser journeys through `mise run e2e`, with a portable loopback server and harness tests.

- **Kinetic soundtrack:** Each of the five campaigns rotates its own selection of the 48 existing recordings; changing campaigns fades to the next playlist.
- Describe the sharp strip and gradual blur in Shuttrix Mini photos and videos.
- Paint keeps its file-drop area identifiable with a dashed viewport outline and a persistent status-bar hint, even after editing, importing or restoring a project.

- Document local scoped lint adapters, trusted checkout execution and remaining API/cloud limits in the Workspace guide in all nine languages.

- Paint service releases retry transient public-health failures with a bounded budget and report observed release identities without accepting a stale revision.

- Kinetic W03 now records the 306-kind, 142-family catalogue audit, merged mechanical slices and the remaining live-room and physical-device acceptance.

- Paint shared-room staging restores the most recently active V3 membership on startup; explicit leave disables automatic reopening and recoverable live-resume failures open the exact cached projection read-only. V3 creation and production reservation remain gated.

- Paint's upscale browser fixture now substitutes the canonical TypeScript model catalogue as well as its generated browser asset, matching the standalone bundler's source-resolution rule.

- Paint retouch strokes skip no-op dabs and use the engine's moderate default strength until R06 adds its control.

- Kinetic startup keeps its reload handler at module scope so the shared lint gate passes.

- In Paint, drag the divider on the photo to compare both halves. Auto balances shadows against bright backgrounds and adjusts unlocked light and color controls together.

- Paint now compares three strengths for each of five photo styles. Adjust the result from 0% to 200% and save it with the project.
- **Paint** Liquify pushes, shrinks, enlarges and restores parts of a raster layer in a local project. It works with a mouse, pen, touch or keyboard.
- **Paint** Tilt Shift blurs around an adjustable sharp band. Preview the effect and apply it to a raster layer in a local project.

- Kinetic: local missions can be reset with confirmation and undone in History.

- Kinetic: reset camera orientation with Ctrl-click or the 3D view menu.

- Kinetic: full-width part details preserve catalogue positions and scroll; mechanical previews repeat, with pause and restart.

- **Paint recovery test** Wait for the blank canvas before releasing the size prompts in the standalone editor.

- **Paint tests** Check manual preview rendering after canceling the opening analysis.

- **Paint** Open Color correction at the top of the right sidebar to compare the original with an automatic edit. Paint adjusts contrast and can raise or lower saturation. Apply saves the editable result.

- **Kinetic soundtrack** The main menu and workshop play separate playlists with smooth transitions. Mute or change the music volume directly from either view.

- Kinetic selects each part after placement so you can move or rotate it immediately. Free workshops still offer repeat placement.

- Kinetic: find Parts at the top left and see clear success or timeout feedback after a mission attempt.

- The design system guide is available from the documentation index in all supported languages.

- **Lumiere Mac downloads** use the Android release date version for the same source.

- Kinetic: collapse mission goals, browse parts in a compact phone panel, and choose compatible connection endpoints by touch.

- Paint: retain recovery protection when the connection that supplied a reopened project closes before adoption.

- Paint: invalidate in-flight autosave checkpoints when recovery storage disconnects and retry safely after reconnect.

- Paint: retry unavailable recovery storage from Recent without reloading or replacing active artwork.

- Paint: distinguish unavailable or pending recovery storage from an empty Recent list and keep manual project saving available.

- Paint: prevent obsolete autosave failures from overwriting a paused or replaced document's recovery status.

- Paint: keep local image creation and import independent of Recent-list read failures.

- Paint: keep the paused autosave notice accurate when restarting or restoring a saved project.

- Paint: keep Recent removal and list errors separate from the active artwork's autosave status.

- Paint: handle failed companion metadata requests without unhandled storage rejections; preserve atomic recovery and deletion.

- Paint: explain what pausing local autosave means for saved projects and new edits.

- Site: use one catalog for documentation links and guide screenshot metadata.

- Paint: retain keyboard focus after removing a recent project, including the final row.

- Paint: distinguish a committed Recent project deletion from a failed subsequent list refresh.

- Paint: keep autosave active for new artwork when the startup Recent list or previous project recovery fails.

- The live Sky Altar sky loads its fonts, and /.well-known/security.txt is served: the Pages upload keeps dot folders.
- The Sky Altar card opens the live sky in the browser at /skyaltar/sky/, with "Open the sky" in each of the 9 languages.
- The Sky Altar card on the astrology pages shows a readable Google Play button, styled like the site's other main buttons.
- The website's not-found page explains the error in its main heading and names the logo's home destination for assistive technology.

- Kinetic fans blow harder in dense air and softer in thin air, and a pressed bellows shows its puff of air in 2D and 3D.
- Kinetic light works in spatial 3D designs: sun windows, flashlights, mirrors, prisms and magnifiers trace their beams through the 3D world, a magnifier lights a fuse in depth, and the 3D editor draws the beams.
- Kinetic conveyors run as a loop: the top carries objects forward and the underside carries what presses on it back. Conveyors show both runs in 2D and 3D.
- Kinetic belts stop at 480 px between pulley centres. Belt runners follow the same limit, and the port hint shows it from the same rule.
- Kinetic Studio desk lamps have a pull cord: a rope jerked taut switches the lamp on or off. A lit lamp shines a beam that light sensors and solar panels see, and the lamp can be mirrored to face either way. A new mission teaches it.
- Paint preserves stroke-edge colors through Undo, Redo and offline project recovery in WebKit.

- Paint: prevent native text selection on the editing stage from interfering
  with selection resize and other canvas drags.

- Kinetic Studio adds a monkey on a bike that pedals its belt while it sees a banana, a curtain that a jerk on its rope pulls open, and a lizard that flicks objects in front of it up and forward.
- Kinetic Studio adds animals: a mouse that runs to cheese it can see and slips through gaps a cat cannot, a cat that chases and catches the mouse cartoon style and runs from fast objects, a pedestrian who turns at walls, and a food can that a powered can opener opens for the cat.
- Kinetic Studio adds air: bellows that puff when something lands on them and a hot-air balloon that rises over a candle. A whistling kettle now jets steam that pushes things, and any air flow that stays on a candle blows it out.
- Kinetic Studio adds light: a laser, a flashlight with a one-time button, a sun window, mirrors, a prism, a light sensor, a solar panel and a magnifier that lights a fuse with focused sunlight.
- Kinetic Studio adds household electrics: a wall socket that a hit or a click switches, a power strip, a desk lamp, a toaster that pops what sits on it, a vacuum cleaner, a kitchen mixer and an electric motor that drive belts.
- Kinetic Studio adds belt runners: a squirrel wheel, a bump-start mouse motor, a running drum, a windmill, a hand crank, a belt generator and a belt-driven fan. Belts show their motion and slip under overload.
- Paint: keep color correction preview busy until its current pixels are
  painted, preventing stale ready frames when Auto preserves highlights.

- Kinetic missions can set gravity from 0 to 2 g and air density from 0 to 2. Three new missions teach light gravity, dense air and both together.
- Kinetic Studio adds a cannon, a toy gun, a spring glove and a latch hammer. Shots appear during the run, replay the same way and mark what they hit. The inspector sets the muzzle speed and elevation. Six new missions teach them.
- Kinetic Studio adds fire and blasts: a candle, match, fuse, flint, dynamite with a plunger detonator, powder keg, nitro and a toy rocket. Blasts push parts and break brick and plank walls. Three new missions teach fuses, the detonator and a spark relay.

- Paint: preserve sampled highlight detail when positive Auto exposure combines
  with locked manual basic adjustments.

- Paint: protect sampled highlight and shadow detail when Auto white balance
  combines with locked manual basic controls; reduce unsafe color gains.

- Paint browser quality checks repeated selection resize, Escape cancellation, alpha and exact Undo/Redo.

- Paint adds an opt-in synthetic live Gemini repair verification with cancel, preview, pixel-quality and history checks.

- Paint production checks verify the editor release inside every smoke scenario and recovery reload.

- Kinetic Studio adds chain beads: link them into an articulated chain that swings, drapes and strikes, bead by bead.
- Kinetic Studio adds two spring catapults that hold level until a release signal, then throw cargo back over the pivot.

- Kinetic Studio adds two slack pulley blocks whose loose rope lets a weight drop before it lifts, and never pushes.
- Kinetic Studio adds six electrical, air and magnet missions so each W04 mechanism family has a lesson and a combined challenge.

- Kinetic Studio adds 11 toy parts, including carts, wind-up toys, bait-driven mice and spring jumpers.

- Kinetic Studio adds cargo containers, sizing slots, scales, finish signals, a flag and three impact sounds.

- Kinetic Studio adds two lifting ratios, two slack rope anchors and preloaded tension and compression springs.

- Kinetic Studio adds a cam, follower, cycling pusher and lift, and compact conveyor, with practice missions.

- Kinetic Studio adds six domino tiles, two rocker switches, two air jets and a mixed-metal repeller, with practice missions.

- Kinetic Studio adds swing doors, counterweighted levers, pendulums, a flywheel and a ratchet pulley, with practice missions.

- Kinetic Studio adds 31 mechanical parts and matching practice missions, including hollow rings, shaped guides, a one-way shelf and spring bumpers.

- Paint: snapped moves stay on whole pixels, so an odd-sized object centred on a guide keeps crisp edges.
- Paint: skip automatic vibrance when it would clip sampled highlight detail.
- Paint browser tests fail with the affected editor state when a shared
  accessibility scan takes longer than 15 seconds.
- Paint: verify exact local project recovery and Undo/Redo after a disconnected
  cold restart of the compiled editor.
- Paint browser tests relay complete Yjs snapshots as base64 strings to
  avoid serializing each update byte individually.

- **CI on a stock Windows runner** the shared setup action now run their
  PowerShell scripts with `-ExecutionPolicy RemoteSigned`, so jobs pass on a
  runner PC that keeps the Windows default policy.
- Paint: calibrate automatic white balance to relative color gains and protect
  sampled per-channel highlights instead of relying on weak absolute differences.

- Paint: recover dark foreground shadows when backlighting blocks global Auto
  exposure; verify the actual automatic recipe through Apply and Undo/Redo.

- Paint: remove the redundant correction enable checkbox, make Auto results
  visible and return to the corrected preview after analysis, including when
  Auto starts at zero strength or from Before.

- Paint: restore private Gemini request submission in Chromium, bound replies,
  discard superseded downloads and retain the mask and artwork on retry.

- Kinetic: use identical bounded physics scheduling in shared and local
  practice, preserving the 15 Hz editor refresh and exact timeout parity.

- Kinetic: add server scheduling headroom for 2× simulation speed while keeping
  the fixed physics step, bounded catch-up and 15 Hz publication cadence.

- Kinetic: keep restored 3D camera angles within the interactive orbit limits
  so older preferences cannot break pointer hit testing.

- Kinetic: show the restored simulation phase for read-only observers instead
  of a stale saving indicator, without granting any run controls.

- Kinetic: accept decimal commas in precise coordinates and rotation, explain
  invalid values and focus the first invalid field before sending any edit.

- Kinetic: include mission targets in automatic mechanism framing when entering
  connection mode, while preserving the camera if everything is already visible.

- Kinetic: rotate or tilt the 3D view in bounded steps from the existing
  camera menu without dragging or editing the shared mechanism.

- Kinetic: pan the camera using arrow keys in Pan mode without moving selected
  parts, including fine and repeated keyboard movement.

- Kinetic: localize the camera toolbar, mechanism overview and graphics quality
  controls in Russian while preserving keyboard navigation and camera actions.

- Kinetic: reset tutorial progress directly from Help, replay the first-visit
  welcome, and start fresh without deleting workshops or campaign progress.

- Kinetic: keep all first-build rail buttons visible and touchable at 320 px,
  including translated placement labels and narrow resized desktop canvases.

- Kinetic: suggest a visible downhill ramp beneath the first ball, so a new
  mechanism can run without moving the ball first.

- Kinetic: first-build Ball and Ramp shortcuts and direct keyboard focus on the
  canvas after choosing a library part.

- Kinetic: recognizable starter part previews and a compact Basic parts palette
  with progressive filter and placement options.

- Kinetic: highlight valid connection targets with checkmarks and precise-port
  destinations with diamonds; synchronize the selected canvas part and inspector.

- Kinetic: keyboard activation of Connect opens the precise connection controls
  and focuses part selection; mouse and touch keep direct scene authoring.

- Kinetic: expose Connect beside the workbench panel controls, with clear
  two-part guidance and cancellation on desktop and touch.

- **Paint:** ignore stale project loads and automatic recovery after a document replacement; release failed Smart Selection workers immediately when a response cannot be read.

- **Paint color correction:** connect full-size scope readers to the canonical
  local/shared layer and composition sessions, with transaction retirement
  and real target tests. Pinned generated bundle delivery remains required.

- **Paint color correction:** prepare the localized, explicit full-resolution
  scope request UI with cancellation and validated results. The generated
  editor port still needs integration; existing sessions retain preview scopes.

- **Paint color correction:** add full-size scope target readers for original
  layers, feathered selections and visible compositions, with exact Canvas
  reference tests; panel integration remains open.

- **Paint color correction:** add a bounded, cancellation-aware engine for
  full-resolution scope accumulation; the panel still uses preview scopes.

- **Paint color correction:** avoid automatic vibrance amplifying neutral
  color casts; add rendered synthetic reference regressions.

- **Paint color correction:** reject invalid white-balance picker centers
  even beside neutral pixels, and exclude colorful or clipped neighbors.

- **Paint color correction:** enforce Auto-specific ranges and quantization
  in Worker replies and report only corrections consistent with unlocked controls.

- **Paint color correction:** protect rare bright channel detail during automatic
  exposure, including partially clipped highlights.

- **Paint color correction:** avoid global Auto white-balance shifts when
  neutral samples disagree, including mixed lighting and local color casts.

- **Paint color correction:** reject inconsistent scope totals and clipping
  percentages when measuring transparent or masked pixels.

- **Paint color correction:** skip obsolete preview and scope calculations before
  starting a queued CPU fallback.

- **Paint color correction:** malformed preview or scope worker replies fall
  back to the bounded CPU calculation without displaying invalid or stale data.

- **Paint recovery:** confirm an opened project even if refreshing Recent fails; keep the recovered identity and edit history and show how to retry the list.

- Kinetic: organize the inspector around building and editing, with native
  expandable specialist sections and a compact first-build default.

- Kinetic: after adding a part in a new blank workshop, select it for moving;
  enable repeat placement from the library when building multiple copies.

- **Kinetic campaign map:** choose a chapter directly and see verified
  completion counts per chapter and across the curated campaign.

- Kinetic: start a new blank workshop with eight familiar basic parts and
  one-click access to the full catalogue; searches include advanced parts.

- **Paint Inpaint** releases its own shared-edit reservation on Cancel even while loading the repair module; late cleanup cannot cancel a subsequent edit.

- **Kinetic starter workshops** wait for actual simulation readiness before
  enabling Run, keep guidance until the room confirms motion, and provide a
  direct Add parts action for blank workshops.

- **Paint startup** keeps textured donor search in the repair worker; object lift uses the same smooth solver without bundling the donor or scanning uniform backgrounds twice.

- **Paint startup** defers Inpaint generation and private seam matching until needed, and prevents cancelled module loads from starting repair or upload.

- **Kinetic first build** explains mission restrictions and temporary editing
  blocks, exposes Free workshop in the parts library, and offers direct centre
  placement from the panel rail without opening Inspector.

- **Paint Inpaint** previews the selected region before applying a repair; cancellation leaves the artwork untouched and stale results cannot overwrite newer edits.

- **Kinetic load verification** exercises a maximum-size dynamic sandbox with
  twelve real sockets across six authenticated participants, checking ordered
  delivery and frame bandwidth without relaxing admission limits.

- **Kinetic release verification** checks deployed build identity, compiled assets
  and disposable room transport after publishing, without relying on the browser
  for raw socket diagnostics.

- **Paint editable text** validates placement through a typed command and only reports success for an accepted layer transaction.

- **Paint viewport** reuses high-DPI ruler buffers and avoids redundant manual-guide writes while retaining keyboard and reduced-motion navigation.

- **Kinetic collaboration** negotiated connections bound outstanding simulation frames and reconnect a stalled client without interrupting healthy peers.

- **Paint local repair** skips the iterative solver for exactly uniform
  surroundings, including transparent backgrounds, while retaining the
  existing feathering, error paths and texture fallback.

- **Paint live color preview** renders changed comparison frames in a local
  worker, coalesces superseded adjustments, and uses transferred pixel buffers
  for instant before/after split movement. The CPU fallback retains identical
  output and the editor releases preview workers on close.

- **Paint Auto correction** analyzes the captured original in a local worker,
  with a cancel action, progress status and bounded CPU fallback. Manual edits
  and locks invalidate pending proposals; repeated Auto preserves locked
  controls and reuses the same transparent parameter model.

- **Paint startup** loads the deterministic color correction raster renderer
  only on Apply or reopening a corrected project. Ordinary raster editing keeps
  the original synchronous rendering path; failed module loading cannot commit
  or silently discard a correction.

- **Paint browser compatibility** retains layered project recovery and Undo/Redo
  when WebKit cannot store PNG Blobs, and preserves selection feathering where
  native Canvas 2D blur is unavailable. Cross-browser smoke verifies the actual
  published editor; real neural model checks retain measured inference evidence.

- **Paint color correction analysis** adds local preview histograms, waveform,
  RGB parade, vectorscope, clipping metrics and a keyboard/pointer neutral-gray
  picker. Scope jobs coalesce off the interaction path and stop on close;
  accepted white-balance samples update the existing editable draft controls.

- **Runner enrollment runtime** uses compatible, fail-closed GitHub redirects
  and tests member sign-in and one-time token delivery in the actual Worker runtime.

- **Runner enrollment recovery** owner setup now checks readiness, saved credential
  names, existing App installation and active deployment runs before taking action.
  Interrupted setup resumes the existing App; creation requires explicit opt-in.

- **Agent instructions across clients** Agent Skills, Archon and private skills now describe scoped context discovery and local setup in all nine project catalogs and matching architecture cards. Cloud sessions still need their own account setup and repository access.

- **App discovery and recovery** adds the Apps link to the studio navigation,
  keeps the app catalog and detail pages in all nine languages, and separates
  each platform's installation links from other official resources. A missing
  private installer now opens a localized retry page instead of serving source
  code. Paint puts tool controls first in both editor shells. Kinetic guided
  practice opens a small lesson collection with an explicit All parts escape.

- **Paint project loading** checks embedded PNG sizes and headers before image
  decoding, including retained original images and recovered projects. Rejected
  files leave the current artwork and Undo/Redo history intact.

- **Kinetic guided practice** teaches eleven editor actions in a separate
  private workshop, with English and Russian instructions, keyboard guidance,
  explicit skipping and resumable progress. Help remains available in the
  editor, and learners can return to their original workshop. The guide checks
  saved actions, live motor signals and successful invitation creation.

- **Kinetic group actions** duplicate or delete an entire selection in one
  saved operation in shared rooms and local projects. Copies keep relative
  positions, settings and internal connections. Shared-room Undo and Redo
  restore the complete group; local projects use saved revision recovery.
  Keyboard and touch controls explain inventory, connection, permission and
  recovery limits.

- **Kinetic W04 troubleshooting** adds a guide to signal diagnostics,
  shared live-control limits, pneumatic stalls, fields and mission
  requirements. Mechanism instructions clarify piston target speeds
  and returning to edit mode before changing a construction.

- **Kinetic electricity, pneumatics and fields** regulated compressors,
  venting valves and force-limited pistons join magnetic repellers,
  buoyant balloons and a pulse button. Ten new missions teach these
  mechanisms, with readable pressure and signal state in 2D and 3D.
  Existing blueprints survive the physics upgrade; incompatible active
  runs restart. Electrical logic missions now reject direct-power bypasses.

- **Kinetic reversible winch** a new cable winch pays out on low input and
  reels in on high input, with bounded force and a native maximum cable
  length. Its two-stage teaching mission requires lowering and retrieving
  the load. Existing winches retain their behavior.
- **Kinetic Generator V2** adds a separate seeded workshop with connected logic,
  timing, transmission and physical delivery challenges, 100 distinct recommended
  designs, bounded reference verification and preserved legacy progress.

- **Install Lumiere across devices** the Archon page lists the shared Windows launcher in all 9 languages.

- **Lumiere Playing button** the music bar returns to the current song, and the tree follows each different song automatically. The feature description covers this in all 9 languages.

- **Song Catalog audio tools** the Songfactory feature listing describes the embedded MP3 Upscaler, tempo correction, reference mastering, batch jobs and A/B exports in all 9 languages.

- **Lumiere playing file** the folder feature describes the persistent highlight and scrolling to files opened from Explorer or Finder in all 9 languages.

- **WBS Updater filter** the feature page describes filtering by app name or
  package ID with autocomplete in all 9 languages.

- **Lumiere folder buttons** the feature page describes the Play all and Shuffle all icons on each folder row in all 9 languages.

- **Lumiere playback controls** the feature page describes compact controls, overflow, saved button order and navigation between wrapped rows in all 9 languages.

- **Farnear music** the project lists Music on the board, the spectrogram and bitrate of a shared music file, in all 9 languages.
- **Farnear installation** the project describes its install button and family setup link in all 9 languages.

- **SpotTheCam quiet over music** the Android app lists Quiet over music: while music or a podcast plays, the voice stays silent, says real cameras only, or says everything, with its architecture line in the 9 languages.

- **10 iPhone apps on the App Store** Memories, SpotTheCam, Shuttrix, Tick-a-Lot, KeepPad, Farnear, Memoire, Sky Altar, ServoHop and Tripforge each get an App Store link, and iOS joins their platforms where it was missing. The iPhone lines of SpotTheCam, Shuttrix and Farnear now say the app is on the App Store, in the 9 languages.
- **Reddit Desk reads as a queue** the project lists Log, Queue, Drafts, Runs and errors, Keys and Help, as the app's `docs/features.md` now does. Steps on top, Cards, Info button and Activity are gone, and the intro says the draft shows beside the thread, in the 9 languages.
- **Songfactory has 12 tiles** the Tile pipeline line and the architecture page of Songfactory count 12 tiles, with the cover and release tiles, in the 9 languages. They said 10.
- **Songfactory catalog, albums and streaming** the project lists Song catalog, Albums and the refrain mix video, and Streaming release: one player plays any take, a song page marks its next step, and the songs go out through RUMEDIA, in the 9 languages.
- **Nightly Play bundle from the workspace** the bundle no longer starts on its own cron lines. The Store release job of the workspace starts it by hand once the app changed and Checks passed, 2 apps at a time.
- **Lumiere desktop opens files first** the Windows and Mac line of Lumiere says the app opens with Open files and Open a folder and takes library folders per media type, in the 9 languages.
- **Lumiere as the default player** the project lists Lumiere as the default player: a film or a song opened from another app plays at once, on the phone, the Google TV, Windows and the Mac, in the 9 languages.

- **Workbench Games ships to Google Play each night** a new `Games Play bundle` workflow builds the signed bundle at 19:00 Sydney when the games changed and sends it to production with What's New in 9 languages. The Play listing now reads in 9 languages too.

- **Shuttrix shows what's in focus** the project lists Focus peaking: thin green lines mark the sharp edges of the preview, and photos and videos come out without them, in the 9 languages.
- **Memories and Shuttrix say what Pro and Plus give free** Memories Pro names its free taste: the 3 people with the most photos, 5 searches a month by what a photo shows, and Edit. Shuttrix Plus names 3 free shots in each Plus mode, in the 9 languages.
- **Lumiere says what Pro gives free** the Lumiere Pro line names the free taste: voice and Hey Lumi for the first 7 days, in the 9 languages.
- **NeuroHop gives a premium game free each week** the project lists Free game of the week: 1 premium game opens each week with no sign in, in the 9 languages.
- **SpotTheCam says what Pro gives free** the project lists SpotTheCam Pro with its free taste: 3 trips with auto start, the stats of the last trip and Ava or Andrew each week, in the 9 languages.
- **Tripforge says what Pro gives free** the Tripforge Pro line names the free taste: 3 searches a month with the wide shift and 1 saved trip, in the 9 languages.
- **ServoHop on the App Store** the project lists App Store: the iPhone and iPad app ships there in Australia only, in the 9 languages.
- **ServoHop Pro tastes** the project lists Price alert and says what Pro gives free: the 365 day chart for 3 servos, Hey Servo for 7 days and 1 price alert. Hey Servo is now part of Pro, in the 9 languages.
- **Farnear free board** the Farnear entry says the board is free and each Pro tool opens in 3 calls for free, in 9 languages.
- **KeepPad free taste** the project says what Pro gives free: 3 share links and 1 linked app of your pick, in the 9 languages.
- **Memoire free taste** the project says what Pro gives free: 3 talks a week and one Pro topic each week, in the 9 languages.
- **Tick-a-Lot free taste** the project says what Pro gives free: 3 prices in each list, 1 shop trip in store order, and 1 Packing and 1 Things to see list, in the 9 languages.
- **Sky Altar free taste** the project says what Pro gives free: one Pro culture each night, the first tip of Today and 3 pairs in Match. The Pro line now counts 18 more cultures, in the 9 languages.
- **Lumiere folders** the project lists Play all and Shuffle all on a folder, and Breadcrumbs with one level up or down, in the 9 languages.
- **Lumiere library scan** the project lists Library scan: a progress line with the folder, the folders done and the time left, folders on different devices at once, and Stop and Scan again in Settings, in the 9 languages.
- **SongCatcher privacy policy** at <https://workbench-soft.com/songcatcher/privacy-policy> for Google Play: the wake word stays on the phone, and only an audio fingerprint goes to ShazamKit.
- **Alina Photography client galleries** the project says what the gallery does now: small watermarked previews of the whole session, picks to keep and to retouch, the amount to pay, and the bought files after the Paid tick. Its architecture line follows, in the 9 languages.
- **Alina Photography reviews** the project lists Reviews: clients leave one with stars, and only the ones Alina approves show.
- **Faster first paint everywhere** the games, LangFlip, the privacy page and the app sites load the visit counter after the page too.
- **Faster first paint** the visit counter loads after the page, so its connection to Cloudflare no longer holds back the text on a slow phone network.

- **Guitar Upscale voice card** the Voice search line says a card plays the match after 4 s unless you pick another or cancel, in the 9 languages.
- **Insiders downloads** each app on the insiders page has a Download button that serves its newest release with no GitHub account. Site Sources, Reddit Desk, Songfactory and Disk Reorg join Suno Download.
- **Insiders page** a private page at insiders.workbench-soft.com/private lists the apps kept off the public site, starting with Suno Download, in the 9 languages. Cloudflare Access lets in only invited emails, and the Worker checks the Access token too.
- **Memories journal** the panel adds Journal about a person: edit or delete a note, add photos and videos, see the photos of that day, and keep a linked Google Doc in step both ways. Its architecture line is in the 9 languages.
- **Visitor counter** each page loads the Cloudflare Web Analytics script, so the studio site, the games and the app pages get their visits counted. It sets no cookie.
- **NeuroHop** НейроИгры is now NeuroHop: the panel takes the new name in the 9 languages, the `#neurohop` anchor, and links <https://neurohop.workbench-soft.com> and its privacy policy.
- **SongCatcher ShazamKit** Song recognition says a build with Apple's ShazamKit and a developer token asks the official catalog, the legal path for a paid Google Play release. The architecture adds `Recognizer.kt`, the ShazamKit link, the token script and the trade-off, in 9 languages.
- **НейроИгры** a panel in Apps, in the 9 languages: neuropsychological games for kids 2 to 12 with filters by age, Luria block and target, step by step game pages, premium games, ads and the admin. It links the live site and its privacy policy; Android waits for Google Play.
- **Lumiere Mac build** `lumiere-desktop-mac.yml` builds the Lumiere dmg from lumiere-player on the free macOS runner of this public repo.
- **SongCatcher Find tabs** the panel adds Find tabs in Guitar Upscale, with its architecture line in 9 languages.

- **SongCatcher 0.3** the panel adds Lyrics, the song cards with covers, the live catch button and the voice in the language of the song name.

- **SongCatcher** a panel in Apps, in the 9 languages: say "Shazam" with the phone locked, and the phone fingerprints the song, asks Shazam and saves it to Spotify and Lumiere. The panel also covers the shared microphone and the wake engine of `wake-share`.

- **МедПоиск** a panel in Development for clients, in the 9 languages: an Android app that searches medical supply prices across Moscow pharmacies and marketplaces, filters them by okrug, keeps a shopping list and opens distributor portals. Its code is private, so the panel has no Source link and no download.

- **PC deploy** manual Pages runs publish after their checks and build pass, even though the push-only affected job is skipped. The deploy task fails when no Pages publication step succeeds.

- **Baristep** a project page and architecture in all 9 languages, with coffee steps, cup angle and jug height, circle and heart videos, and Android updates. The remaining scenes use pictures.

- **Lumiere Player** a Library setup and NAS finder line: the Google TV finds the NAS, lets you tick its shares and asks for the library folders at the first start, as the LG TV does, in the 9 languages.
- **Lumiere Player** the Video library line says the search finds a film by its director, an actor, a genre or a year, from the facts the LG TV keeps on the NAS, in the 9 languages.
- **Shuttrix** the project lists Bug reports, in the 9 languages, and the privacy policy says what a bug or crash report holds and that the server deletes it after 30 days.
- **SpotTheCam** Streets in the recorded voice replaces Streets in Maisie's voice: Ava and Andrew read street names too, in the 9 languages.
- **Lumiere Player** the Video library line names the search panel: films and songs, typed or said into the Google TV remote, in the 9 languages.
- **SpotTheCam** the project lists Streets in Maisie's voice: with Maisie, street names and their limit play in her voice from clips on spotthecam.com, in the 9 languages.
- **Lumiere Player** the project lists the LG webOS app, which browses a USB stick or a NAS share over WebDAV and plays videos on an LG TV, in the 9 languages.
- **Farnear family extras** the Farnear page lists board pages, colouring, noughts and crosses and YouTube together, in the 9 languages.
- **Farnear** Lesson tasks: a quick question, a private notebook per student, and words and stamps the students drag to their places.
- **Songfactory** the project lists ComfyStack video and robot pictures: the clips tile animates the cover with LTX 2.3, lip syncs it to each song, loops it with Wan 2.2 and upscales it to 1080p, and a robot draws a missing cover.
- **Farnear** the Lessons line adds lines kept for the next lesson, export to another device, and a student who gets only new files.
- **Farnear** the project lists Board stamps: a star, a tick, a cross, a heart or a Well done badge put on the board with a tap.
- **Farnear** the project lists Lessons in place of Lessons (planned): slides prepared before the call, a pen lock, a timer, and students who follow the page and zoom.
- **Deploys only what changed** a push that changes no page of the site, such as a `TODO.md` edit, builds and deploys nothing, and the games deploy only when `apps/` changed.
- **Farnear** the project lists Board text: the T button types text on the board, over a file or a screen, for each person to see, edit, erase or undo.
- **Farnear** the Board line says each person can zoom in on a page on their own screen, in the 9 languages.
- **Farnear** the project lists Reactions and raised hands: emoji that rise over the tiles and the board, and a hand that stays up until it goes down.
- **Tripforge** the privacy policy names the Travelpayouts Drive script that the Tripforge website loads.
- **Memories** the project lists Search by what a photo shows: things, people and places in one search.
- **Tripforge** the privacy policy says Tripforge may earn a Travelpayouts commission on Aviasales bookings, and your price stays the same.
- **Tripforge** the Ask feature says the places come from a list of countries and cities, and the date from a calendar.
- **Site** each privacy policy footer links the app on Google Play, and on a phone the page scrolls search results and fields to stop above the order button. The open phone menu gets a solid panel.
- **Site** the Workbench MCP privacy page at `/privacy` gives `hello@workbench-soft.com` as its contact, like every other page.
- **Site** the touch wording of the feature search keeps its space after the sentence before it.
- **Search** the astrology articles give their dates with a time zone, as Google asks for Article markup.
- **Site** every page follows the light or dark theme of the system, and each privacy page links its app on workbench-soft.com.
- **Site** phones get a menu for the sections, touch wording for the feature search, and an order button that hides at the form and the footer.
- **Memories** the privacy policy covers album links and person albums, and says the app asks once before auto upload and auto sort.
- **Site** About and Privacy pages in 9 languages, linked from the footer. The ad wording names the astrology articles, and the testers page uses `hello@workbench-soft.com`.
- **Shuttrix** Raw photo leaves beta: it is on by default and keeps a room in front of a bright window bright, in 9 languages.
- **Tripforge** a feature for dark mode, which follows the phone or browser theme, in 9 languages.
- **Memories** a feature for event folders: a word in brackets on a folder name puts a link to it in a view folder on the NAS, which any file browser opens, in 9 languages.
- **Games** the Android app sells Remove ads, a tapped room link opens the app, and a room in kids mode shows no ads. Kids mode starts off, and the privacy page names the speech recognition.
- **ServoHop** links open the Google Play build of the app too, in 9 languages.
- **Tripforge** the privacy policy names the 3 day server logs, why each piece of data is used, how to see, correct or delete it and where to complain, as the app's own policy does.
- **ServoHop** features for links that open the app and the open source licences in Settings. The station list says when a state's prices are late and keeps the last area offline, and old prices leave the map after 3 days, in 9 languages.
- **UX audit 2026-11-16** on a phone the Games and Sites menus open inside the screen, the header menus, footer links and language picker take a bigger tap, the testers and astrology pages get a globe language button that closes on a tap outside, the search box gets a Close button, and the Sites menu lists Aspiration Style once, in 9 languages.
- **Langflip** a feature for the welcome on the first start, and the layout feature says the tooltip names the layout too, in 9 languages.
- **Shuttrix** the Russian pages call the manual dials «шкалы», as the app does, in place of «диски».
- **How it is built** each project block adds 8 short lists on the system behind it: scale and limits, data, interfaces, reliability, security and privacy, performance, build and release, and the trade-offs, in 9 languages.
- **Sky Altar** a tap on a constellation shows the figure the theme draws there, and a button reads its myth aloud, in every language.
- **Lumiere Player** Voice commands say Hey Lumi plays the last, the first or the 2016 album of a band, in every language.
- **Engineering** section 04 of the home page shows how the studio builds software: code rules, tests, specs, docs, coding agents and the stack, in 9 languages. Its numbers come from GitHub on each deploy and each night: lines, files, functions, types, tests, modules, files under 100 lines, specs, docs, commits and merged PRs.
- **Lumiere Player** the Audiobooks feature says a wrong skip back to a chapter goes on where it left off, in every language.
- **Property Trends** a new web release redeploys the site through `mise run deploy`, the same task the PC runs.
- **Shuttrix** a workflow builds the small ONNX Runtime and OpenCV that make the Shuttrix APK smaller.
- **Deploy** `mise run deploy` puts the site live from the PC through the Pages workflow on `main`.
- **Tickalot, KeepPad and Sky Altar** list the fast scroll thumb of their long lists and how it works, in every language.
- **Projects** each panel shows how the project is built: its parts, the data flow and its links to other projects. Each feature opens to how it works, in every language. SpotTheCam, Tickalot, Consdr, Tripforge, Alina Photo, Aspiration Style and CI list the features their repos added.
- **Testers page** workbench-soft.com/testers lists the steps to join the closed tests and the Join and Install links of the 16 Android apps, in every language.
- **Lumiere Player** the card calls it an Android player with voice control for video, music and audiobooks, which also installs on a Google TV, in every language.
- **App audit 2026-11-14** a game survives a reload and a restart, a telephone entry waits for the socket, the apps get an Ad privacy choices button, the site serves its own fonts, and the Memories, Lumiere, Shuttrix, Tripforge and Langflip privacy texts name what the apps contact.
- **Shuttrix** lists the iPhone app and what it leaves out, in every language.
- **Lumiere Player** voice commands name Hey Lumi, turn on Bluetooth, in every language.
- **Memories** lists the iPhone build and what it leaves out, in every language.
- **Games** the Android app asks for ad consent in the EEA, the UK and Switzerland through its own AdMob message.
- **ServoHop** lists Area search and Hey Servo, in every language.
- **Farnear** lists the iPhone app, in every language.
- **Sky Altar** lists the constellation stories, in every language.
- **Guitar Upscale** lists the iPhone app, in every language.
- **Farnear** lists Messages in a call, Button hints and Close Farnear and take back its permissions, in every language.
- **Property Trends** lists the iPhone app, in every language.
- **Privacy** workbench-soft.com/privacy covers Workbench MCP, the internal tools that read the Workbench Soft AdMob and Play accounts.
- **Sky Altar** the project page lists 19 cultures, with the new Celtic Elven Grove.
- **Farnear** lists Contacts and rooms and Search and share preview, in every language.
- **Farnear** Call stage says the device details of another participant can switch their microphone or camera, in every language.
- **Lumiere Player** Phone speaker says a Bluetooth device that plays no sound hands the sound to the phone, in every language.
- **Projects** Farnear shows 4 screenshots, Archon lists Services, Settings and The PC in every language, and the Langflip page gets its own share picture.
- **Home page** phones from 320 px keep the search and language buttons on screen, and the dim text passes the WCAG AA contrast.
- **Games** a room reconnects after the phone sleeps or the network changes, and a mistyped room code says the link is broken. The edge proxy fix and a lighter home page ship with it.

- **Guitar Upscale** Song upload says an MP3 finds its song online with the chords, in every language.

- **Lumiere Player** lists Online music: in the GitHub APK, Hey Lumi plays songs no folder holds, found in the MusicBrainz catalog, in every language.

- **local-ci** the project lists CI trends, the charts of the status page, in every language.
- **Search** the home site gets short descriptions in 9 languages, a share picture, `WebSite` JSON-LD, a 404 page that leads home and `/llms.txt`. The games get titles that fit in search results, a `robots.txt` with the sitemap, and sitemap links between each English and Russian game page.

- **Projects** Farnear Take a photo, Shuttrix Raw photo (beta), Lumiere Spotify and YouTube, and the Workbench Games party look, in every language.

- **Lumiere Player** describe the video library and voice search for videos in every language.

- **Farnear** describe stalled-media recovery, shared call names and board documents in every language.

- **Memories** the People description includes merging an unknown person from their card in each language.

- **Projects** short videos play next to the screenshots of KeepPad, Lumiere Player, SpotTheCam and Memories. Shuttrix shows its first screenshots, and ServoHop, SpotTheCam and Lumiere Player get one new screenshot each.
- **Sky Altar** the project page lists 18 cultures, the gallery of each culture's pictures and a calm track per culture.
- **Agent Skills** the project page lists Help on a site, Hung runs, Agent hooks and Rewrite a repo, which moved there from Agent Skills, private.
- **local-ci** the project page lists Sites, the Deploy site button for each org repo with a site.

- **Farnear** the project page says the board draws a line, an arrow, a box or a circle with a drag.

- **Games** the drawing board gets Line, Rectangle and Circle. Drag from corner to corner, and the fill paints inside a closed shape. The project page lists them.

- **Farnear** the project page says text messages are built.

- **Farnear** the project page says "Contacts and ringing" is built: a tap on a person rings their phone.

- **Farnear** the project page lists "Return to a call" and the planned "Contacts and ringing".

- **Lint before the push** a pre-push hook runs `mise run lint`, so a lint or format error stays on the PC instead of failing Checks on `main`.

- **Games** the room, the word lists, the kids pictures and the voice come in all 9 languages: German, French, Spanish, Chinese, Japanese, Korean and Norwegian join English and Russian.

- **Farnear** call stage, screen sharing, your name, video background and the call transcript join its features, in all 9 languages.

- **Games** a new party look for the site and all three games: night glows, frosted cards, round display type, chunky buttons and a colour per game.

- **Games** everyone, the host too, picks an animal, a name and the language on joining, and can change them in the lobby. The room code in the header copies the link in every phase. Guess the drawing scores by speed and word length, and pays the artist most when everyone guesses fast.

- **ServoHop** the map line says the middle pins are yellow and the cheapest price sends out coloured earthquake waves, in all 9 languages.
- **Projects** each entry matches its repo's features.md: new Pro, ads and feature lines across the apps, Agent Skills one line per skill, and disk-reorg joins the internal tools, in all 9 languages.

- **Lumiere Player** Audiobooks, Find tabs and Google Play build join its features, in all 9 languages.

- **Songfactory** the tile pipeline replaces the workflow pipeline, and the Archon Songs line says the tab draws it, in all 9 languages.

- **Sky Altar astrology** a page with two ad slots loads AdSense once and fills each slot once, in place of twice.

- **CI** a `property-trends-web-*` release starts Pages on `main`, so the deploy passes the `github-pages` rule. Deploys queue again, and an older commit skips its deploy.

- Describe the SongFactory audio workbench, workflow pipeline and per-song videos in 9 languages.

- **Shuttrix and Memories** describe the shared editor, save choices, lens effects and fonts in 9 languages. Shuttrix also describes sharing selected photos, shutter timing and exposure limits.

- **WBS Updater** the project joins the internal tools with Update all and the App list, in 9 languages.

- **SpotTheCam** the project describes road travel checks and local speed units in 9 languages.

- **Guitar Upscale** the project describes playback fingering diagrams for the current guitar settings in 9 languages.

- **Guitar Upscale Pro** the card now describes the one-time Android purchase and the open web features in 9 languages.

- **Guitar Upscale** the project describes touch swipes to the previous and next chord in 9 languages.

- **Memoire** a privacy policy at <https://workbench-soft.com/memoire/privacy-policy> for Google Play.
- **Lumiere Player** a privacy policy at <https://workbench-soft.com/lumiere/privacy-policy> for Google Play.
- **Memoire** the card lists Updates, the update check of the GitHub APK, in 9 languages.
- **Memoire** the card lists Memoire Pro, the one time purchase for talk practice, sync, the widget, all topics and no ads, in 9 languages.
- **Memories** the card lists Memories Pro, the one time purchase for People, album links, NAS duplicates, Edit, Draw and no ads, in 9 languages.
- **Farnear** the card lists Farnear Pro, the one time purchase for the board, lessons, sharing and no ads, in 9 languages.
- **Lumiere Player** the card lists Lumiere Pro, the one-time purchase for voice commands and no ads, in 9 languages.
- **Consdr** the card lists If you leave your job: the payout figure on a leave date and four ways out of the lease, in 9 languages.

- **Lumiere Player** the card lists the music library, the music player and voice commands with Hey Lumi, in 9 languages.

- **Tripforge** the Sites menu and the Tripforge card link to the web app at <https://tripforge.workbench-soft.com>.
- **Projects** Aspiration Style, the site of Maria Shilova, closes Development for clients. Each group folds on a click on its title, Internal studio tools starts folded, and open source projects carry a mark and a Source code link, in 9 languages.
- **Projects** Speed Camera Scraper leaves the projects list, since it is an internal helper for SpotTheCam.
- **Lines of code** a fifth number in the hero: the non-blank source lines git tracks across the studio repos, 345,413 today. `mise run code-lines` counts them again.
- **Sky Altar astrology** the astrology section in Russian, German, French, Spanish, Chinese, Japanese, Korean and Norwegian, and an Astrology guide link on the Sky Altar card of the home page.
- **Sky Altar astrology** the house articles follow whole sign houses as the app does, the Today page shows the Sun's sign in ice blue and your sign in rose, and the privacy policy covers the birth details and the Open-Meteo city search.
- **Sky Altar astrology** 88 articles in 9 languages at /skyaltar/astrology/ on the signs, planets, houses, aspects, compatibility, the Chinese zodiac and numerology, a Today page with the Sun and Moon signs and a tip per sign, and marked ad slots. The site serves /ads.txt.
- **Spot the Cam** Loud warnings name the two switches in Settings: Bluetooth and the system volume, in 9 languages.
- **Langflip** the feature list names Update from GitHub: a check once a day and an update after a click, in 9 languages.
- **SongFactory Enhance a song** in 8 more languages, so the Pages build passes the catalog check again.

- **Screenshots** ServoHop shows its priced map on a computer and a phone, KeepPad a list of sorted notes and an open note, Lumiere Player its calm look, and SongFactory the Enhance compare page first.
- **Workbench Games ads** the Android release build shows real AdMob ads from the app "Workbench Games". Debug builds, iOS and the developer's phone keep Google's test ads.
- **Farnear** the Ads line names ads around a call, none during one, and the A$2.99 purchase, in 9 languages. The stack names React, Vite and Kotlin in place of Expo.
- **Shuttrix Remove ads** the Ads line says a one time purchase removes the gallery banner, in 9 languages.
- **Sky Altar privacy policy** at <https://workbench-soft.com/skyaltar/privacy-policy>: the camera picture and the position stay on the phone, the AdMob ads with the Google partner sites link, the consent form and Remove ads.
- **Tripforge** an Ads line in the features, in 9 languages: Android ads until a one time purchase removes them, none beside the booking links.
- **Shuttrix privacy policy** a Remove ads section: Google Play takes the payment, and the app asks Google Play whether the account owns the purchase.
- **ServoHop** a Site text and guides line in the features, in 9 languages: the home page explains the map in words, and guides cover fuel pricing, each state scheme, the grades and EV charging.
- **Lumiere Player** runs on Android phones too, in 9 languages: touch on a phone, panel buttons and sponsor skip. The stack line says Android Views in place of Jetpack Compose.
- **Alina Photography** under Our clients in the Sites menu, at its Worker address.
- **Shuttrix Macro** a Macro line in the Shuttrix features, in 9 languages: a bug or a drop from 2 to 3 cm with the frame width in mm.
- **Shuttrix focus** the Focus line says a drag of the reticle moves the point, as the app does since its focus reach change.
- **Sites menu** in the header: each site we host, then Our clients with Aspiration Style. Farnear links to farnear.workbench-soft.com.
- **Sky Altar** lists Updates from GitHub: the Android app finds a new version and has Check for updates in Settings.
- **Shuttrix privacy policy** at <https://workbench-soft.com/shuttrix/privacy-policy>: photos and place tags stay on the phone, the AdMob banner in the gallery and the consent form.

- **Development for clients** a new section on the projects list. Its first card is Alina Photography: portfolio, booking, questions, admin, calendar sync and client galleries.

- **Shuttrix** Exposure says a slow shutter shows a big "Hold still".
- **Workbench Games** the page lists Kids mode, and Drawing tools mentions the big colours.
- **SpotTheCam** the Android app lists Trip stats: speeds, time over the limit, cameras passed too fast and time lost in traffic jams.
- **Games** kids mode, on by default: tap an animal to join, picture words read aloud, guesses by tapping a picture, ring timers, confetti and stars. The lobby puts Play first, and the trash, the logo and Remove ask before they act.
- **Shuttrix Astro and Moon** the page lists the night sky held in the hand and the moon at 10x, in every language.
- **Shuttrix Ads** the page lists one banner under the gallery grid, with the camera and the viewer clear.
- **Shuttrix Auto tune** the page says a tap on the preview sets Light, Warmth and Color too.
- **SpotTheCam** the Trip log says each trip gives the km driven and the km walked apart.
- **Shuttrix Portrait** the page says the blur keeps what you tap sharp, near or far, a person or a thing.
- **Shuttrix, Sky Altar** each lists its new Clock: the time on the camera and over the sky.
- **SpotTheCam** Camera warnings say on the lock screen when the camera stands on the other side of the road.
- **Shuttrix** Lenses says a selfie zooms to fit the people in the frame.
- **Sky Altar** Ambient music names the violin song, the off switch and the own audio file.
- **Games apps** the developer's phone gets a Show test ads box in the lobby, to show or hide the test banner right in the app.
- **App icons** Tripforge shows its badge of peaks on an anvil, and Lumiere Player gets its stained glass play mark in place of the letter tile.

- **Sky Altar** lists Camera stars: a dim camera, stars on it that twinkle with sparks, and a gold flash when they match the sky.
- **Songfactory** lists Cleanup of AI artifacts: the build cleans each song and keeps the original.
- **Order form** the Contact section takes orders right on the page, and the corner button turned from Feedback into Order an app, which scrolls to it. Email stays as a backup line.
- **Reddit Desk and Tripforge** Reddit Desk lists Steps on top, and the Tripforge feature is named To Tickalot, as in the apps' docs.

- **Site Sources** the card shows the popup with its progress bar and the one zip it saves.
- **Shuttrix Auto tune** the Shuttrix page lists the Auto button that sets Light, Warmth and Color for the scene.
- **Feedback** a Feedback button in the corner of every page opens a short form that mails the studio. The footer and `#feedback` links open it too.
- **Site Sources** joins the tools: a Chrome extension that saves a page, its files and the original sources from its source maps with one click.
- **Games menu** Games in the header lists each party game and the Workbench Games panel, which now links to each game.
- **Features** one line each in two columns, the first 6 shown and the rest behind Show all.
- **Property Trends** the Rents feature covers NSW, QLD, SA and TAS.
- **SpotTheCam** the Trip log feature says the speeds stay on your phone.
- **Memories** Memories in the browser joins the features, and the platforms list Web.
- **Shuttrix** Slow motion and Time lapse join the features.
- **Agent Skills, private** a Feature queue feature: sessions on one app take turns on shared files, and one release follows.

- **Shuttrix** a Portrait feature: people sharp and the background soft, with a slider for the blur.
- **Shuttrix** the Exposure feature names the FIT button that sets ISO and shutter for the scene.
- **Sky Altar** a new app entry: the night sky through the phone in the style of 13 old cultures, with ambient music.

- **Names** the Tick-a-Lot entry and the Tripforge link to it spell the app Tick-a-Lot.

- **Screenshots** Memoire, Tripforge, Lumiere Player, Langflip, Media Organizer, Archon, Reddit Desk, Songfactory and local-ci show a strip of screenshots in their panels.
- **Shuttrix** its entry points at `memories/apps/shuttrix`, where the camera now lives.

- **SpotTheCam** the Android app lists Loud warnings: full volume from the phone speaker, also in silent mode or with Bluetooth on.
- **Groups** projects sit under apps for people, tools for developers, internal studio tools and the archive. Archon, Agent Skills private and the Memories demo NAS join the internal tools.
- **Icons and screenshots** each project panel shows the app icon and a strip of screenshots.
- **Email** the site, the Memories pages, the Langflip page and the games name `hello@workbench-soft.com`.
- **Projects** each heading of each repo's `docs/features.md` shows on the site, in all 9 languages. Shuttrix, Farnear, Memoire, Lumiere Player, Property Trends, Tripforge, Reddit Desk, Songfactory and Speed Camera Scraper get their own entries.
- **Docs** each heading of `docs/features.md` links its spec.
- **Property Trends** the suburb price map opens at <https://workbench-soft.com/property-trends/>, unpacked from its newest release.

- **Games domain** the games move to <https://games.workbench-soft.com/games/>, and the home page lists them as Workbench Games in all 9 languages. The deploy waits for the Cloudflare token.
- **Names** the project pages call the apps KeepPad and ServoHop.
- **Markdown** markdownlint-cli2 lints the docs in `mise run lint` and CI.

- **Domain** the site opens at <https://workbench-soft.com>. `www` and <https://workbench-soft.github.io> send each path there.
- Specs: one file per feature under `specs/`, with each dated spec moved in as an entry under `## Changes`.
- **Memories policy** the Memories privacy policy says Google Play handles the Remove ads payment, and the app only learns whether you own it.
- **Langflip page** the title and the heading name the search words, a FAQ answers 5 questions, and `sitemap-index.xml` lists the page. The Memories page gets `SoftwareApplication` data. `docs/marketing.md` holds the marketing plan.
- **Docs** `docs/architecture.md` and the games architecture doc get a Decisions section: why each part won, what it costs and which rivals lost.

- **9 languages** the home page reads in English, Russian, German, French, Spanish, Chinese, Japanese, Korean and Norwegian Bokmål. English stays at `/`, the others sit under `/ru/`, `/de/` and so on, and a menu in the header switches between them. Each page lists the others for search engines, and `sitemap-index.xml` lists them all.
- **Lint and format** oxfmt formats the whole repo. oxlint lints the home page and the edge Worker, as it already did the games. CI runs both.

- **Icon** the browser tab and the home screen show a white wrench and hammer on a violet to pink tile, in place of the `WS` letters. The 10 drafts sit in `design/icons/2026-10-31`.

- **Games apps** a phone that got the developer key over adb shows no banner. `--ads on` on the dev-phone script brings Google's test banner.
- **Games rooms** a malformed message no longer stops a room, a kick in drawing telephone moves the step on, and a room keeps 24 seats at most.
- **Room codes** the join form takes only the letters codes use, and a broken room link says so in the apps too.
- **Games protocol** each socket hello carries a version, for the apps that ship their own client.
- **Search palette** screen readers hear the result the arrow keys select.
- **CI** the site builds on pull requests, and the Pages actions are pinned to commits.
- **Games** guess the drawing, drawing telephone and clue duel at /games/, with rooms by link, English and Russian pages, and Android and iOS apps.
- **Edge** a Worker for workbenchsoft.com that sends each path to the app that owns it in registry.json.
- **Home page** a portfolio of each project with each of its features, the services the studio offers, its process and a contact block. Built with Astro, with a WebGL2 hero and a search on `Ctrl+K`.
- **Langflip** a page at /langflip/ with the Windows download, and a link from the home page.
