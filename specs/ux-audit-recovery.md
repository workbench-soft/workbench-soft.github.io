# UX audit: discovery and recovery

This change addresses findings D01–D05 of the 5 December 2026 repository audit.

## Downloads

An app with an asset pattern requires a matching release asset. Missing assets
must never fall back to a source archive. Source archives remain supported for
apps deliberately installed from source. A failed download returns a private,
localized HTML recovery page with Retry and Back to apps. Successful responses
retain their attachment header. The catalog link does not force error HTML to
download as a file.

## App discovery and language

The main desktop and mobile navigation exposes the app catalog. Every catalog
and app-detail page exists in the studio's nine languages, with consistent
breadcrumbs, language selection, canonical links, alternate links and schemas.
Existing store URLs remain unchanged. Platform rows use only known installation
destinations. An absent public link is explained explicitly; support is reachable.
An Android release must not be offered as an iOS or web installation.

## Paint and Kinetic

Paint renders brush color, size and opacity ahead of Layers and keyboard help.
The standalone fallback arranges the same order before binding its controls.
Keyboard shortcuts remain collapsed and existing focus/scroll restoration stays.
Kinetic practice exposes a small lesson collection while retaining All parts,
Favorites, Recent, search and category controls. It does not change inventories
or grant parts that the current mission disallows.

## Verification

Behavior tests cover installer selection, failed-network recovery, all locales,
platform-link boundaries, Paint control order and lesson-collection updates.
The existing Paint browser suite checks both real editor shells. Complete the
repository's lint, formatting, type, unit, build and browser gates on the PR head.
Measure build output and startup behavior separately; a successful build is not
evidence that browser, device or screen-reader checks passed.
