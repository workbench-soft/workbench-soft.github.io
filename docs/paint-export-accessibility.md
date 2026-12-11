# Paint export format accessibility evidence

This verification slice addresses P21/P22 in the
[Paint delivery specification](paint-delivery-spec.md) and
[W11](https://github.com/workbench-soft/workbench-soft.github.io/issues/1482).
It reconciles part of the historical
[#786](https://github.com/workbench-soft/workbench-soft.github.io/pull/786)
export-field SSR audit without introducing its obsolete test dependencies.

The existing browser suite already scans the default Export dialog. The
compiled editor now additionally runs three independently initialized browser
scenarios with the existing axe WCAG 2.2 AA-tagged audit:

- PNG: open by keyboard, toggle transparency off/on with Space, verify the
  labeled background input appears/disappears, and scan both resulting states.
- JPEG: select the format, verify disabled transparency and the labeled
  background field, decrease quality with ArrowLeft, verify the value and
  retained slider focus, and scan the resulting state.
- WebP: adjust quality with ArrowLeft, scan the transparent state, toggle
  transparency with Space and scan the opaque and restored transparent states.

All three scenarios require a named dialog and Escape returning focus to its
actual trigger. Existing export download and focus tests remain in place.
The real compiled public and offline browser jobs exercise these scenarios.
No product behavior or public feature descriptions change.

Node syntax validation is separate from a hosted browser/axe result. Record
the main browser run and exact candidate before treating the checks as passed.
Physical screen readers, touch/stylus, high zoom/reflow, contrast and the
remaining historical SSR/discovery coverage are not closed by this slice.
