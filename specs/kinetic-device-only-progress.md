# Kinetic: progress on the device, no profiles

## 2026-12-12 — hide guest profiles, publication and community

The owner wants a simple game: open Kinetic on a device and see your progress,
with no profile and no registration. Progress already lives on the device, so
the profile UI only adds steps.

- **Hidden** the Campaign dialog no longer shows "Guest profile and device
  transfer", the community mission browser, custom mission publication or
  community moderation. Publication and moderation already depend on a profile
  ID, so hiding the panel hides them too.
- **Kept** local progress, local custom drafts, the mission player, opening
  existing share links and saved workshops work as before. Making new share
  links needs publication, so it is hidden too.
- **Hidden link** `?profiles=1` on the Kinetic page shows the hidden screens
  for the rest of the browser session. The browser acceptance scripts for
  profiles, custom publication and community open the page with it.
- **Server** the Worker keeps its profile routes, so a person who made a
  profile earlier can still delete it on the guest profile deletion page.
- **Community** stays disabled. The activation script and its `TODO.md` line
  are removed.

Not done: removing the profile and community code itself. It stays behind the
hidden link until the owner asks for it back or for its removal.
