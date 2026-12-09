# Kinetic W07: off-screen view, run outcome and endpoint snap

This W07 slice closes three coding gaps of U03, U04 and P03. Physics, rooms,
permissions and saved designs don't change.

## Parts outside the view (P03)

- **Edge markers** a pill with an arrow and a count sits at each canvas edge
  that has parts or mission goals beyond it, in 2D and 3D.
- **Fit all** the Fit button shows the same total as a badge. Its accessible
  name and tooltip say "N items outside the view", so screen readers and
  touch users get the count without the canvas.
- **Build area edge** a dashed gold frame marks the ±8192 world limit that the
  server enforces, labelled "Build area edge".

## Run outcome (U04)

- **Timeout** the run limit opens a panel above the transport: what happened,
  how many goals finished, and three actions. **Fix the design** resets to Edit
  and returns focus to the canvas. **Retry** resets, then starts a new run by
  itself once Edit returns; it reports a failure after 10 seconds.
  **Show hint** opens and focuses the mission hint disclosure.
- **Viewers** see why they can't reset or retry instead of disabled buttons.
- **Pause** a short line says that Resume continues this run and Reset returns
  to editing.

## Endpoint snap (U03)

With grid or gear/rack snap on, dragging a long part (beam, ramp, rail,
track) near another long part's end joins the two ends exactly. Reach is 12
screen pixels, capped at 32 scene units. A ring marks the meeting point while
dragging, and the notice "Ends aligned. Connect the parts to fasten them."
follows the drop. A closer gear or rack mesh wins over an endpoint.

All new strings ship in en, ru, de, fr, es, zh, ja, ko and nb.

## Not verified here

Physical touch devices, spoken screen-reader output and native browser zoom
need the W07/W13 manual acceptance.
