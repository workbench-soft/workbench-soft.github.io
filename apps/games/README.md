# Workbench Games

Free party games at [games.workbench-soft.com/games](https://games.workbench-soft.com/games/): guess the drawing, drawing telephone and clue duel. A person makes a room, sends the link, and friends play in the browser or in the Android and iOS apps.

## Run it

```bash
mise run dev
```

- **Site** <http://localhost:4321/games/> with hot reload. It sends `/games/ws` to the Worker.
- **Worker** <http://localhost:8787/games/> serves the last build with the rooms. `mise run preview` builds first.

## Check and build

Kinetic's [simulation controls guide](docs/kinetic-simulation-controls.md) explains
Step, speed, timing limits and committed run recovery. The
[inspection and replay guide](docs/kinetic-trace-replay.md) covers live motion,
signals, contacts and a separate saved replay preview. The
[selection guide](docs/kinetic-selection-fragments.md) covers clipboard editing,
atomic group actions and the verified 100-part project workflow.

Kinetic's [sound guide](docs/kinetic-audio.md) explains the local mixer,
simulation sounds, optional music and pause/background behavior.

Kinetic's [friction-clutch guide](docs/kinetic-friction-clutches.md) explains
torque limits, overload slip, signal controls and the teaching missions.
The [mechanical-joint guide](docs/kinetic-mechanical-joints.md) covers rigid
brackets and cargo lifts.

```bash
mise run check
```

- **Lint** oxlint. **Types** the pages and the Worker. **Tests** Vitest on the rules of each game.
- **Build** `mise run build` writes `dist/`. The pages sit in `dist/games/`.

## Deploy

```bash
mise run deploy
```

The `Games` workflow deploys on each push to main once the repo has `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The build reads these variables:

| Variable                                                 | What it sets                                                                         |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `PUBLIC_SITE_URL`                                        | The site the pages and the apps point at. Default `https://games.workbench-soft.com` |
| `PUBLIC_ADSENSE_CLIENT`                                  | `ca-pub-…` for the site banners                                                      |
| `PUBLIC_ADSENSE_SLOT_PAGE`, `PUBLIC_ADSENSE_SLOT_ROOM`   | The banner units on the pages and in the room                                        |
| `PUBLIC_ADMOB_BANNER_ANDROID`, `PUBLIC_ADMOB_BANNER_IOS` | Override the AdMob banner units. Both default to the real unit                       |

## Android and iOS

```bash
mise run app:android
```

- **Android** builds the web files, copies them into `android/`, then opens Android Studio.
- **iOS** `mise run app:ios` does the same for `ios/`. The `Games iOS` workflow builds it on GitHub's macOS runner and, with upload on, sends it to App Store Connect.
- **Icons** `pnpm icons` draws the web icons and the iOS icon and launch screen from the logo.
- **Icons** `pnpm icons` draws the PNG icons and the share image from SVG.
- **Ads** a release build of the Android app uses the AdMob app `ca-app-pub-8598703460892343~1509665312` and the banner `ca-app-pub-8598703460892343/4481644716`. Debug builds, iOS and the developer's phone use Google's test IDs.
- **Google Play** the app is `com.workbenchsoft.games` on production. The `Games Play bundle` workflow builds the signed bundle at 19:00 Sydney when `apps/games` changed, and sends it to the `PLAY_TRACK` variable's track with What's New in 9 languages. Its version code is `2 + run number`. A run by hand from the Actions tab does the same at once.
- **Play secrets** the repo holds `GAMES_ANDROID_KEYSTORE_BASE64`, `GAMES_ANDROID_KEYSTORE_PASSWORD` and `PLAY_SERVICE_ACCOUNT_JSON`, copied from Bitwarden by `rotate-secrets.ps1 -FromVault`. The upload key, alias `upload`, sits in `%USERPROFILE%\.android-keys\games`.
- **Play listing** `store/play-listing.json` holds the title and the descriptions in the 9 store languages. A change there goes to Play through the Play Developer API.
- **Consent** the AdMob message "Workbench Games GDPR" asks for consent in the EEA, the UK and Switzerland, in 8 languages. In the apps, the Ad privacy choices button on the privacy page changes the answer, where Google asks for one.
- **Remove ads** the `remove_ads` one-time product of Play Console and `games_remove_ads` of App Store Connect, bought through `@capgo/native-purchases`.
- **App Store** `mise run app-store-listing` writes the texts, then `mise run app-store-setup` the categories, age rating, price, territories, review notes, the purchase and the shots in `store/screenshots/`.
- **App Links** `well-known/assetlinks.json` holds the Play app signing certificates, and the build copies it to `/.well-known/` of the site.

## Kinetic on Android

Kinetic uses `com.workbenchsoft.kinetic`. [Kinetic Android](../../.github/workflows/kinetic-android.yml)
builds the website twice. The Play bundle omits the external installer. The
direct APK sets `PUBLIC_KINETIC_DIRECT=1`. Both open the same local menu.
Use a clean checkout and the [staging action](../../.github/actions/kinetic-stage/action.yml)
for the commands. The default manual run uses Google test ads.

For production, register the Android package in AdMob, add an adaptive banner
and include Kinetic in the consent message. Set the repository variables
`KINETIC_ADMOB_APP_ID` and `KINETIC_ADMOB_BANNER_ANDROID`. Store the dedicated
`KINETIC_ANDROID_KEYSTORE_BASE64` and `KINETIC_ANDROID_KEYSTORE_PASSWORD` in
Bitwarden and sync to GitHub. Use the alias `upload` with matching passwords.
Preserve the direct signing key for all APK upgrades.

A game push with those settings opens the signed APK offline in an emulator
before publishing it to a `kinetic-vYYYY.MM.DD.run` release. The signed AAB
stays in Actions for Play.
Use the [Kinetic listing](store/kinetic-play-listing.json), [Play icon](../../design/store/kinetic-play-icon.png)
and [feature graphic](../../design/store/kinetic-play-feature.png). Create the
one-time `remove_ads` product in the Kinetic Play app. Test purchase, restore
and refund with a licensed tester. Verify the AdMob privacy form, banner
removal, rotation and upgrading over a saved project on a physical device.

## Kinetic on iOS

The [Kinetic iOS workflow](../../.github/workflows/kinetic-ios.yml) starts the
standalone game on an iPhone simulator. It stages `com.workbenchsoft.kinetic`
and uses Google's test banner. A manual upload runs the simulator check first
and sends a signed build to App Store Connect with the Kinetic banner ID.

Use the existing Apple distribution certificate and App Store Connect key.
Register a separate Kinetic bundle ID and app record. Create
`kinetic_remove_ads` as a non-consumable purchase. Test the purchase and
restore in TestFlight before submitting the app. The banner only appears in
the main menu when the consent SDK permits an ad request.
