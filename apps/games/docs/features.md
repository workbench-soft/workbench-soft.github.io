## Kinetic landing, campaign map and results

- **World type:** Campaigns, chapters and individual missions display 2D, 3D or a mixed 2D / 3D label. The editor header shows the actual saved world type, not the camera angle. Into the Depth is an independent, entirely spatial campaign.
- **Separate sandboxes:** Main menu → Free workshop 2D or Free workshop 3D opens an empty world of the chosen physics type. Each is a new saved project; camera rotation cannot convert one into the other.
- **Spatial one-way shelf:** Place a shelf from Structure and turn its marked side toward incoming cargo. Loads can pass through the reverse side. In 3D, the marked face follows the full part rotation. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial conveyors:** Open Power in a 3D workshop to place a standard, reverse, compact or switched conveyor. Rotate the belt to carry cargo into depth. Wire the switched conveyor to drive it only while its input is high. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial editing:** Select an unlocked 3D part and drag its labeled X, Y or Z handle to move only that coordinate. Orbit or switch projection if an axis points directly at the camera. Grid snapping, overlap validation, keyboard and precise coordinate fields remain available.
- **Spatial timers:** The 3D Power catalogue includes the existing fixed delays, adjustable timer and zero-delay relay. Wire them as in 2D; the output stays low until the configured delay has elapsed and resets when the input turns off. Paused spatial snapshots preserve the remaining ticks. Other unsupported mechanisms stay marked as planned.
- **Spatial signal memory:** Power includes the clock, edge detector, pulse generator, toggle latch, counter and debounce circuit in 3D. Their timing follows simulation ticks and continues from a restored snapshot. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial signal-powered parts:** Wire the hamster wheel, motor wheel, narrow blower or supported magnet and repeller from the 3D Power catalogue. The input controls movement or field force. Tilt a motor to aim its axle in space. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial optical signals:** Wire a powered laser to a switch and aim it at a light sensor or solar panel in the 3D workshop. Walls block the beam, mirrors reflect it into depth, and the receiver supplies a signal on the next simulation tick. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial powered rotors:** Wire the motor gear or motor pulley in a 3D workshop. A high signal drives its axle with the configured torque. The axle coasts when the signal drops. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial rocker sensors:** The impact panel and weighted rocker switch send a signal when a load tips their long arm in 3D. The counterweight clears the signal as the panel returns. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial library:** A 3D world lists only the parts that work in 3D. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Drawn chute:** Draw a chute through points in the 3D workshop, with its height set for each point. It bends round obstacles and keeps a ball on its track. Chapter 11 has two missions for it, Behind the block and Over and under. A third, Belt behind the wall, drives a door from another depth. [Spatial workshop](../../../specs/kinetic-studio/15-spatial-workshop.md)
- **Spatial winches:** Fast, heavy and reversible winches lift loads in 3D. Ropes and springs join parts at different depths. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial household:** Sockets, power strips, desk lamps, toasters and vacuum cleaners work at any angle in 3D. [W18](../../../specs/kinetic-studio/16-genre-parity.md)
- **Spatial animals:** Mice, cats and pedestrians cross a 3D floor in any direction. Monkeys, curtains, lizards and can openers work at any depth. [W18](../../../specs/kinetic-studio/16-genre-parity.md)
- **Spatial surprises:** Scissors, needles, spring boxes, wind-up toys and kettles work in 3D and act the way they point. [W18](../../../specs/kinetic-studio/16-genre-parity.md)
- **Spatial air:** Bellows puff along their spout, flames lift hot-air balloons and draughts blow out candles at any depth. [W18](../../../specs/kinetic-studio/16-genre-parity.md)
- **Spatial launchers:** The cannon and the toy gun shoot along their barrel at any angle in 3D and knock over what they hit. [W18](../../../specs/kinetic-studio/16-genre-parity.md)
- **Spatial fire:** Candles, matches, fuses, flint, rockets and explosives work in 3D. Blasts push parts in every direction, break brick and wooden panels and open holes in the brick walls of a mission. [W18](../../../specs/kinetic-studio/16-genre-parity.md)
- **Spatial nails:** A nail pins the plank, loose wheel or gear it goes through in 3D, and the part turns about the nail at any angle. Ropes, springs and wires show in the 3D view. [W18](../../../specs/kinetic-studio/16-genre-parity.md)
- **Spatial impacts and runners:** Super balls, scatter bumpers and fragile targets react to impact force in 3D. Running wheels, hand cranks, windmills and belt fans drive belts and move air. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial mechanisms:** Latches, trapdoors, catapults, spring gloves, cycling slides, bumpers, balloons and rush pipes work in any orientation in 3D. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial ballast:** Counterweighted levers, pendulums and blocks with a heavy end balance and swing around tilted axles in 3D. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial transmissions:** Connect two gears or two pulleys on parallel axles in the same plane. Meshing gears turn in opposite directions. An open belt turns both pulleys in the same direction. Wire a clutch to engage or release its belts. Light and heavy friction clutches slip above their adjustable torque limit. The belt generator brakes its shaft and sends a signal when it turns fast enough. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial latch:** Wire the existing SET/RESET latch in the 3D Power catalogue. A high SET holds the output high until RESET; simultaneous inputs reset it, and an unconnected port keeps it low. Simulation snapshots retain its state.
- **Spatial tick register:** Connect one signal to the tick register in Power. Its output starts low and then shows the previous tick’s input. This one-tick delay lets a circuit feed back through a wire without forming an instantaneous loop. [W16](../../../specs/kinetic-studio/14-spatial-3d.md)
- **Spatial pulse button:** Select the Pulse button from Power, connect its OUT port and press it during Run or Pause. The output lasts six simulation ticks; another press restarts it. Snapshots preserve queued and remaining ticks.

- **Landing:** The start dialog opens with what Kinetic is, a runnable ball-and-dominoes preview, and four ways in: Continue, Campaign, Sandbox and Play together.
- **Startup:** A centered pair of meshing gears shows that Kinetic is loading on the web and in the mobile apps. Reduced motion keeps the gears still. A failed or stalled start offers a reload. The main menu opens before mission data downloads. Campaigns and Challenges show a loading status and offer Reload if the download fails. [First load](../../../specs/kinetic-first-load.md)
- **Keyboard navigation:** Static menu and campaign headings do not receive focus. Opening a menu section or campaign focuses its Back button; returning restores focus to the selected mode or campaign.
- **Continue:** Reopens the newest work from this device: the saved local draft, else the last other online workshop, else the current build.
- **One chooser:** Below the landing, the start dialog offers only Show me how and three working examples, so each way in appears once.
- **Campaign map:** Thirteen illustrated chapters show solved missions, stars, difficulty range and minutes. The first unfinished chapter is marked Recommended, and every chapter stays open.
- **Stars:** Solve a mission (1), use at most two hints (2), and use no more parts than its par (3). Stars stay on this device.
- **Skip for now:** Moves to the next mission and marks the skipped one; a later win clears the mark.
- **Parts:** Open the catalogue from the upper-left toolbar. On compact campaign layouts, a vertically scrolling strip of illustrated parts and remaining stock opens to the left of the canvas. The separate information action and explicit catalogue expansion keep descriptions and filters available. Free workshop and expanded catalogue layouts retain their existing docks.
- **Placement:** Missions and free workshops select each newly placed part so you can move or rotate it straight away. Free workshops offer an optional repeat mode. Occupied placements are refused, quick placement looks for a clear nearby position, and dragging retains the last valid pose. Contact, shallow aligned ramp-end seams and supported mechanical connections remain possible.
- **Reset mission:** Confirm in the bottom-right corner of a local mission to restore its starting design and camera. Undo restores the previous design without changing the camera.
- **Connect parts:** The rail names the part-connection tool explicitly and omits it when the mission has no available connectors. Inspector retains precise port controls.
- **Results:** A labelled strip shows whether the mission is complete or still unsolved. Wins add a brief sparkle when motion is enabled. The win panel shows stars, parts, time and a personal best. A timed-out run shows goal progress and offers a retry.
- **Android and iOS:** Back closes the open dialog first, and returning to the app refreshes campaign progress.

- **Next mission** after a local win, one tap saves the next mission. Revision history retains the finished design.

Guide: [Kinetic campaign](kinetic-campaign.md).
Spec: [product flow](../../../specs/kinetic-studio/product-flow.md).

## Kinetic Workshop Classics chapter

Chapter 13 of the campaign holds 15 missions built from the W18 genre parts.
Each one is a long chain: a kettle fires a cannon by wire, a torch lights a
sensor that sets off dynamite, a monkey pedals a generator. The last hint
names every part to place and every wire or belt in the screen language.

Guide: [Kinetic campaign](kinetic-campaign.md).
Spec: [Genre parity](../../../specs/kinetic-studio/16-genre-parity.md).

## Kinetic stretch and mirror parts

Walls, ramps, beams, tracks and conveyors take any length from 40 to 600 px.
Drag the end handles or type a length in the inspector; Mirrored flips a ramp
or reverses a conveyor. Physics, 2D and 3D follow the new length.

Guide: [Kinetic genre parts](kinetic-genre-parts.md).
Spec: [Genre parity](../../../specs/kinetic-studio/16-genre-parity.md).

## Kinetic genre goals and works-with cards

Missions can ask to light, pop, blast, fill, reach, launch, hit, protect,
balance, break or cut, with hold times and start ticks. Library cards list the
parts each part works with in a separate full-width detail view and play a looping, pausable example.

Guide: [Kinetic genre parts](kinetic-genre-parts.md).
Spec: [Genre parity](../../../specs/kinetic-studio/16-genre-parity.md).

## Kinetic pipes, containers and fragile targets

Balls roll through pipes and bends, land in buckets and baskets, and break
aquariums, vases and cages. Special balls, a scatter bumper and a trapdoor
add new chains.

Guide: [Kinetic genre parts](kinetic-genre-parts.md).
Spec: [Genre parity](../../../specs/kinetic-studio/16-genre-parity.md).

## Kinetic toys and surprise mechanisms

Scissors cut ropes, needles and spinning gears pop balloons, and belt-wound
boxes spring open. A wind-up toy drives for 5 seconds, and a kettle on a flame
whistles a signal.

Guide: [Kinetic genre parts](kinetic-genre-parts.md).
Spec: [Genre parity](../../../specs/kinetic-studio/16-genre-parity.md).

## Kinetic nails, planks and loose wheels

A nail pins a loose plank or wheel where you put it, and the part turns
freely. Planks stretch into seesaws of any length, and ropes tie to their ends.

Guide: [Kinetic genre parts](kinetic-genre-parts.md).
Spec: [Genre parity](../../../specs/kinetic-studio/16-genre-parity.md).

## Kinetic on a phone

Pick a part from the narrow strip, see where it fits, and lift your finger to place it. Rotate and delete stay beside the selected part. To connect parts, press Connect parts, tap one, then a matching one. Goals fold away to free the board. The room and the local project keep the design when
the phone turns or the app goes to the background.

Spec: [Mobile editor](../../../specs/kinetic-studio/mobile-ux.md).

## Kinetic saved part groups

Kinetic’s 3D compass toggles orbit and shows the current orientation. Drag to rotate: a drag left pushes the left edge away, a drag right the right edge. Twist two fingers to roll, or choose a rotation direction in the View menu.

Right-click selected parts to group or ungroup them. Use **Saved groups** to
select an assembly, and **Edit one member** to transform a part within it.
Group membership survives reopening local projects and shared rooms.

Guide: [Selection and groups](kinetic-editor-groups.md).
Spec: [Persistent part groups](../../../specs/kinetic-studio/persistent-groups.md).

## Kinetic presence and soft edit leases

- **For the person** in a shared room you see which parts other players have
  selected or drag, with their colour, a shaped badge and "Player N".
- **Soft lease** picking a part someone else holds shows "Player 2 is editing
  this part" and leaves the edit allowed. A claim expires 8 seconds after its
  last refresh.
- **Languages** labels and the notice ship in all 9 languages.

Guide: [shared rooms](kinetic-collaboration.md).
Spec: [collaboration core](../../../specs/kinetic-studio/collaboration-core.md).

## Kinetic first-run choices

- **Behavior:** New visitors choose guided practice, campaign, an empty workshop or an editable sample.
- **Examples:** Gravity ramp, chain reaction and switch-driven motor each open an independent private blueprint.
- **Safety:** Explicit project and invitation links open directly. The previous design remains unchanged when opening a new workshop fails.
- **Empty workbench:** A hint over an empty workbench names a first part and opens Parts, in nine languages.
- **Room server down:** A new or public room that never loaded opens an empty local workshop after three failed attempts, or at once offline, so parts still place and run.
- **Room service busy:** When the daily room write quota runs out, the room and the local workshop say "Room service busy, try after 00:00 UTC." in nine languages.
- **Access:** Help reopens the chooser. Keyboard, touch, small screens and reduced-motion settings work with the choice cards.

Guide: [guided practice](kinetic-tutorial.md).
Spec: [first-run experience](../../../specs/kinetic-studio/first-run-experience.md).

# Features

## iPhone and iPad app

- **Where:** the App Store, bundle `com.workbenchsoft.games`, with the same pages as the Android app.
- **Offline:** the home screen and Kinetic Studio open and run with no network. The party games need the room server.
- **Purchase:** Remove ads and Restore purchase sit under the lobby in both apps. Restore says what it found, in 9 languages.
- **Ads:** the AdMob banner of the iOS app. Debug builds and kids mode keep the test banner or no banner.

Spec: [Party games](../../../specs/party-games.md).

## Kinetic 3D camera without dragging

- **Where:** enable 3D, then open More view controls (⋯).
- **Appearance:** wood, metal, rubber, glass and foam use distinct surface finishes; crates show panel seams and bracing. All quality tiers retain these cues. The 2D fallback uses matching material shading across the whole catalogue and crate seams; highlights follow the actual stretched size. Part colours, labels and physics are unchanged.
- **Behavior:** rotate left/right or tilt up/down in bounded steps. Reset orientation in the same menu or Ctrl-click the compass to face the editing plane.
- **Safety:** camera actions are local, preserve zoom and do not edit or broadcast the shared blueprint.
- **Access:** localized labels; no extra toolbar buttons or canvas shortcut requirement.

Guide: [camera controls](kinetic-inspector.md).
Spec: [U03](../../../specs/kinetic-studio/04-experience.md).

## Kinetic private mission drafts

- **Private verification:** a gated profile-only panel submits matching draft and player attempt files for server replay. Public sharing remains unavailable.

- **Portability:** export a player attempt and reopen it on another device without restoring victory.

- **Where:** Campaign → Custom. Capture a workshop or reopen an exported draft.
- **Behavior:** author or import a private draft, export a solution-free challenge, play locally and use automatic recovery or independent checkpoints.
- **Safety:** reopening validates the versioned document without changing the workshop or publishing a solution.
- **Connections:** the draft sets a budget per connection kind; players connect parts within it, and server publication replays the connections.
- **Limits:** delivery and topple objectives with a coordinate-based player preview; canvas integration is not yet available.

Guide: [private mission drafts](kinetic-custom-missions.md).
Spec: [P04](../../../specs/kinetic-studio/01-product.md).

## Kinetic sound mixer

- **Behavior:** local master/effects/music levels control material impacts,
  powered-device loops, brief edit/signal feedback and recorded music.
  Each authored campaign rotates its own share of the 48 soundtrack recordings.
- **Where:** Sound in the Kinetic inspector, with keyboard and touch sliders,
  a quiet preview and explicit Retry, in shared rooms and local/offline projects.
- **Feedback:** playback and saved-settings messages are separate. Unavailable,
  starting, interrupted and failed audio have clear states; denied storage
  keeps the current settings usable for the session.
- **Limits:** sound starts muted and waits for a gesture after reload. Pause,
  reset, disconnect and background transitions release active sounds. Audio
  remains supplementary; other players retain their own levels.

Guide: [sound](kinetic-audio.md).
Spec: [Kinetic experience](../../../specs/kinetic-studio/04-experience.md).

## Kinetic 3D models and motion

- **Behavior:** every catalogue part has a 3D model chosen from its registry
  fields: toothed gears, grooved pulleys, tyred wheels, levers on stands,
  conveyors with moving slats and an upright running hamster.
- **Where:** the 3D view of every Kinetic workshop, room and campaign level.
- **Feedback:** placing or connecting a part shows one 180 ms ring. Circuit
  labels such as AND and SR show in 3D as in 2D.
- **Limits:** far zoom draws plain silhouettes; shadows only on High. Reduced
  motion turns the ring off, and pause freezes belts and the hamster.

Guide: [3D graphics quality](kinetic-render-quality.md), [art bible](kinetic-art-bible.md).
Spec: [W08 visual quality](../../../specs/kinetic-studio/w08-visual-quality.md).

## Kinetic friction clutches

- **Behavior:** light and heavy passive clutches limit torque on each belt.
  Overload causes slip; releasing the signal lets the receiver coast.
- **Where:** Power in the parts library, Free workshop torque controls,
  and the Gentle clutch engagement and Clutch against resistance lessons.
- **Limits:** 0.5–120 N m per belt at the clutch shaft. Authored missions
  keep fixed settings. The simulation does not model temperature or wear.

Guide: [friction clutches](kinetic-friction-clutches.md).
Spec: [Kinetic mechanisms](../../../specs/kinetic-studio/02-mechanisms.md).

## Party look

- **For the person** the site and the room glow like a party at night, or in candy pastels in light mode, with frosted cards, round Fredoka type and a colour per game: pink to orange, teal to blue, violet to red.
- **Where** every page and each game screen.
- **Limits** the glows and the bobbing pictures stop under reduced motion.

Spec: [party-games](../../../specs/party-games.md).

## Rooms by link

- **For the person** one link brings friends into the same room, with no account.
- **Where** "Create a room" on `/games/` and on each game page. In the Android app a tapped room link opens the app on that room, once per app start, so the logo and Back leave it. In the Android app, Back closes the app from the home page. The lobby has Copy and Share, and the room code in the header copies the link in every phase.
- **Join** everyone who opens a room in a new tab, the host too, picks an animal, types a name if they like and picks the language. Change in the lobby opens it again.
- **Limits** 2 to 12 players. A room forgets everything 30 minutes after the last player leaves.

Spec: [party-games](../../../specs/party-games.md).

## Kids mode

- **For the person** a child who can't read or type still plays. A tap on an animal joins, words come with a picture and a speaker button, guessers tap 1 of 4 pictures, timers are rings that empty, and a right guess plays a chime with confetti and stars.
- **Where** "For little ones" in the lobby, off by default. A room in kids mode shows no ads. The microphone beside the text fields and the "How to play" pictures show in both modes.
- **Limits** picture words exist for guess the drawing only, 80 in each of the 9 languages. Kids mode guess skips the host's own words. Speech and the microphone need the browser's support, and the microphone hides where it is missing.

Spec: [party-games](../../../specs/party-games.md).

## Guess the drawing

- **For the person** draw a word, guess the others' drawings, race for points. A guess earns 50 to 300 by speed, a little more for a longer word. The artist earns the guessers' points split over all guessers, so a fast guess by everyone pays most.
- **Where** the first game in the lobby.
- **Word level** the host picks Easy, Medium or Hard. Easy takes the hand made lists of things to draw. Medium aims at B2 and Hard at real C2 words, with about 1 in 5 a simpler C1 or B2 word. Medium and Hard come from the word pool Memoire teaches from.
- **Letter hints** the letters open evenly over the turn, up to half the word by the end.
- **Limits** word lists in English, Russian, German, French, Spanish, Chinese, Japanese, Korean and Norwegian. Medium and Hard exist in English and Russian, and the other languages keep the hand made list. The host can add words, and with 12 or more use only those.

Spec: [party-games](../../../specs/party-games.md).

## Drawing telephone

- **For the person** a phrase turns into drawings and back, and the album shows how it changed.
- **Where** the second game in the lobby.
- **Limits** no score. A player who joins mid game watches until the next one.

Spec: [party-games](../../../specs/party-games.md).

## Clue duel

- **For the person** a team word game where every clue is public and stealing pays.
- **Where** the third game in the lobby.
- **Limits** 4 players or more, in two teams.

Spec: [party-games](../../../specs/party-games.md).

## Drawing tools

- **For the person** pen, eraser, fill, line, arrow, rectangle and circle from the drawing tools Paint shares, Shift for a 45° line, a square or a round circle, Alt to draw from the centre, 20 colors and 4 sizes, or 12 big colors and 3 sizes in kids mode, undo with Ctrl+Z, clear on a second tap.
- **Where** under the canvas when it is your turn to draw.
- **Limits** a drawing holds up to 40,000 points.

Spec: [party-games](../../../specs/party-games.md).

## Languages

- **For the person** the room, the words and the voice work in English, Russian, German, French, Spanish, Chinese, Japanese, Korean and Norwegian. The pages read in English and Russian, and a browser in another of the 9 starts the room in its own language.
- **Where** the language link in the header, and the language picker in the room, on the join screen and in the lobby.

Spec: [party-games](../../../specs/party-games.md).

## Ads

- **For the person** the games stay free. A banner sits on the content pages, in the lobby and on the results. In the apps the page keeps the height of the banner free at its end, and the banner goes before the next page opens.
- **Where** AdSense on the site, AdMob in the apps.
- **Units** a release build of the Android app shows the banner "Games lobby banner" of the AdMob app "Workbench Games". Debug builds and the iOS app show Google's test banner.
- **Limits** no ad shows while someone draws or guesses, nor in a room in kids mode.
- **Remove ads** the Android lobby shows a Remove ads button. A one-time A$2.99 purchase hides the banner for good, and the app restores it on a new phone.
- **Consent** in the EEA, the UK and Switzerland the apps ask before ads load. The privacy page of the apps shows an Ad privacy choices button there, which opens Google's form to change the answer.
- **Developer's phone** the apps hide the banner on a phone that got the developer key from `mise run dev-phone` in the `workspace` repo. There the lobby shows "Show test ads (developer phone)": ticked, Google's test banner comes back, cleared, it hides again. `--ads on` and `--ads off` set the same box.

Spec: [party-games](../../../specs/party-games.md).

## Android and iOS apps

- **For the person** the same games as an installed app.
- **Where** Google Play and the App Store, once published.
- **Limits** the apps need the network to reach the rooms.

Spec: [party-games](../../../specs/party-games.md).

## Kinetic off-screen view, run outcome and endpoint snap

- **Off-screen parts:** edge markers and a count on Fit all show parts and goals outside the view; a dashed frame marks the build area edge.
- **Time's up:** a timeout panel offers Fix the design, Retry and Show hint; Pause explains what Resume and Reset do.
- **Endpoint snap:** with a snap mode on, a dragged beam or track joins another part's end exactly.
- **Editor cues:** locked mission parts carry a padlock, Live inspection marks where a signal stops, the Project panel shows the link limit, and the run badge tells reconnecting from offline.

Guide: [off-screen view, run outcome and endpoint snap](kinetic-editor-completion.md).
Spec: [U03, U04, P03](../../../specs/kinetic-studio/04-experience.md).

## Kinetic compact selection controls

On compact planar and spatial layouts, selecting a part reveals rotate, delete and inspector actions beside it or in a dock outside the canvas. The controls hide during gestures and simulation, use the existing guarded edit pipeline, and preserve Undo/Redo. Device and production acceptance are tracked in [KUX07](../../../specs/kinetic-studio/mobile-ux-follow-up.md#2-kux07--контекстные-действия-выделенной-детали-p0).

## Kinetic for Android

Spec: [Android release readiness](../../../specs/kinetic-studio.md#android-release-readiness).

The Kinetic icon opens the offline game menu. The menu offers a one-time ad
removal purchase at the price returned by Google Play. Restore purchases
checks the current account. A network error keeps the previous entitlement.

Direct installations check for new versions when the app opens or returns
to the foreground. Settings offers a manual check. Android keeps downloading
in the background. The progress bar shows MB and percent with a cancel button.
The Play build leaves installation and updates to Google Play.
