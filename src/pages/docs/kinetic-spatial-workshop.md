---
layout: ../../layouts/Guide.astro
title: "Kinetic spatial workshop"
description: "Draw and test machines in a true 3D workspace with work planes, spatial strokes and signal devices."
---

Choose **Free workshop 3D** to build in a true spatial world. Existing 2D projects keep their planar physics.

## Draw a spatial stroke

Choose a supported part such as a chute or beam and select the XY, XZ or YZ work plane. Place the first point on a visible surface, socket or explicit plane, then add points. You can change plane through the last node, adjust depth, enter exact coordinates or snap the end to a socket.

The preview uses the same centreline, profile, rounding and end caps as the physical collider. Sharp bends, self-intersections and insufficient radii are highlighted before commit. Enter or **Done** commits the whole stroke as one undoable action. Backspace removes the last draft point; Escape cancels. Camera orbit preserves the draft. Top, front and side projections help align the design while physics remains 3D.

## Spatial signals

The Pulse button sends a server-accepted HIGH signal for six simulation ticks (0.1 seconds), then returns LOW. During Pause, a press is queued and starts on resume. Reset clears pending pulses. A SET/RESET latch can retain an effect after the pulse ends. Supported spatial timers and snapshots preserve in-progress signal state during recovery.

The inspector shows server-confirmed output; it does not activate controls optimistically. Stale run revisions and storage failures are rejected.

## Limits

Not every catalogue part has a spatial collider yet. Only supported parts appear in the spatial catalogue; other mechanisms remain planned or available in 2D. Touch, accessibility, mobile performance and human mission playtests remain separate acceptance work.
