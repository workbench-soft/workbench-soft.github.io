# Kinetic Studio: searchable parts library

The parts library is a Preact component inside the existing Astro workshop.
Search by part name, identifier, category or description. Search ignores
case, accents and punctuation. Select a category or enable Available only
to hide exhausted parts. Mission-restricted parts remain hidden.

Filters are local to the current editor and do not change the shared
blueprint, selected placement tool or the inventory. The server continues
to validate all placement requests. The library keeps its keyed controls
and local filter state when another player changes the inventory.

The editor supplies a derived inventory snapshot, and the adapter skips
rendering when the snapshot and editing state are unchanged. Canvas, physics,
3D rendering and WebSocket transport remain independent of Preact.

This is a partial implementation of U02/E01. Favorites, recent parts,
a curated synonym dictionary, drag-and-drop and measured large-catalog
performance are separate work. The current browser smoke exercises search,
category and availability filtering alongside the two-client workshop.
