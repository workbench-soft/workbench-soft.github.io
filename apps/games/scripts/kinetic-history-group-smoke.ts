import assert from "node:assert/strict";
import type { Page } from "playwright";
import { place, until } from "./kinetic-smoke-helpers.ts";
import { selectPart } from "./kinetic-panel-smoke-support.ts";
import { expectGroup, selectGroup } from "./kinetic-group-support.ts";
import {
  historyState,
  historyView,
  type HistoryWatch,
} from "./kinetic-history-observer.ts";
import {
  historyCommit,
  historyReverse,
  historySaved,
  historyShot,
} from "./kinetic-history-support.ts";
import {
  assertGroupCopy,
  withoutGroup,
} from "./kinetic-history-group-support.ts";
import { historyGroupMobile } from "./kinetic-history-group-mobile.ts";
import { historyGroupReplay } from "./kinetic-history-group-replay.ts";

export async function historyGroupSmoke(
  a: Page,
  b: Page,
  watches: HistoryWatch[],
  ids: string[],
) {
  for (const watch of watches)
    assert.ok(historyState(watch).editCapabilities?.includes("group-actions"));
  console.log(
    "Group actions: copy settings and internal links without reconnecting external endpoints",
  );
  await selectPart(a, ids[0]);
  await a.locator("#part-setting").fill("2");
  await historyCommit(a, watches, () =>
    a
      .locator("#part-settings-panel form")
      .first()
      .getByRole("button", { name: "Apply setting" })
      .click(),
  );
  const gear = historyState(watches[0]).design.parts.find(
    (part) => part.id === ids[1],
  )!;
  const external = await place(
    a,
    "gearLarge",
    "Large gear",
    gear.x + 72,
    gear.y,
  );
  await historySaved(a);
  await selectPart(a, ids[1]);
  await a.locator("#connect-selected").click();
  await selectPart(a, external);
  await historyCommit(
    a,
    watches,
    () => a.locator("#connect-selected").click(),
    undefined,
    "link",
  );
  const baseline = historyState(watches[0]).design;
  assert.equal(baseline.links.length, 2);
  await selectGroup(a, ids);
  await selectGroup(b, [external]);
  const count = historyView(watches[0]).undoCount;
  const copied = await historyCommit(
    a,
    watches,
    () => a.locator("#duplicate").press("Space"),
    undefined,
    "duplicate-parts",
  );
  const copies = assertGroupCopy(
    baseline,
    copied.after.design,
    copied.command,
    ids,
  );
  assert.equal(
    historyView(watches[0]).undoCount,
    count + 1,
    "A group copy is one history entry",
  );
  await expectGroup(a, copies);
  await expectGroup(b, [external]);
  await historyShot(a, "group-duplicated");
  await historyReverse(a, watches, "undo", baseline);
  await expectGroup(a, []);
  await historyReverse(a, watches, "redo", copied.after.design);
  await selectGroup(a, copies);
  await historyCommit(
    a,
    watches,
    () => a.locator("#board").press("Delete"),
    baseline,
    "delete-parts",
  );
  await expectGroup(a, []);
  await historyReverse(a, watches, "undo", copied.after.design);
  await historyReverse(a, watches, "redo", baseline);

  console.log(
    "Group deletion: remove internal and external incident links in one keyboard operation",
  );
  await selectGroup(a, ids.slice(0, 2));
  const removed = withoutGroup(baseline, ids.slice(0, 2));
  await historyCommit(
    a,
    watches,
    () => a.locator("#board").press("Backspace"),
    removed,
    "delete-parts",
  );
  assert.equal(removed.links.length, 0);
  await historyReverse(a, watches, "undo", baseline);
  await historyReverse(a, watches, "redo", removed);
  await historyReverse(a, watches, "undo", baseline);
  await historyGroupMobile(b, [watches[1], watches[0]], ids);
  await historyGroupReplay(a, watches, ids);

  // Leave the original history fixture intact for the remaining peer/phase scenarios.
  await selectPart(a, external);
  await historyCommit(
    a,
    watches,
    () => a.locator("#delete").click(),
    withoutGroup(baseline, [external]),
    "delete-parts",
  );
  await until(
    () => historyState(watches[1]).design.links.length === 1,
    "The temporary external link is removed",
  );
}
