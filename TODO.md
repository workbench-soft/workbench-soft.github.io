# TODO

## feat/games: party games at games.workbench-soft.com/games

- [ ] **Apple account** join the Apple Developer Program, 99 USD a year (payment).
  1. Open <https://developer.apple.com/programs/enroll/> and enroll as Workbench Soft.
  2. Open <https://codemagic.io/signup> and sign up with GitHub.
  3. Tell an agent "set up the iOS build of the games". It adds the iOS AdMob app, Universal Links, the tracking prompt and `PrivacyInfo.xcprivacy`.

## private-apps: the insiders page

- [ ] **Token** give the deploy token "Access: Apps and Policies" Edit, so `mise run invite` works (denied). Until then invites go through the dashboard, as the README says.
      `powershell -NoProfile -ExecutionPolicy Bypass -File "$env:WBS_ROOT\workbench-soft.github.io\scripts\person-steps\private-access-token.ps1"`

## app-audit

- [ ] The artist's strokes drawn while the socket is down are lost on reconnect. Replay them with a merge into the snapshot.
- [ ] The games apps ship Preact, Capacitor, canvas-confetti and Fredoka with no licence notices. Add a notices page or file.
- [ ] The stack strip in `src/components/Marquee.astro` pauses only on hover, with no keyboard or touch pause (WCAG 2.2.2). Add a pause control.
- [ ] `src/pages/apps/catalog.json.ts` still hand-codes the GuitarUp Tuner entry, which belongs in `src/data/projects.ts`.

## marketing

- [ ] **Test back on Reddit** the r/TestersCommunity post promised a same-day swap. u/NumisScanDev-Stathis asked on 2026-11-18: join <https://groups.google.com/g/numisscan-testers> on the phone's Gmail, open <https://play.google.com/apps/testing/com.numisscan.collectorapp>, install NumisScan Collector, keep it 14 days, and reply under the post with a screenshot. Reddit is blocked for the agent (denied).

## AdSense for workbench-soft.com

- [ ] **Ad units** once AdSense approves the site (wait):
  1. Make 3 display ad units: the article, a games page and a games room.
  2. Open <https://github.com/workbench-soft/workbench-soft.github.io/settings/variables/actions>.
  3. Set `ADSENSE_CLIENT` to `ca-pub-8598703460892343`, then `ADSENSE_SLOT_ARTICLE`, `ADSENSE_SLOT_PAGE` and `ADSENSE_SLOT_ROOM` to the unit IDs.
