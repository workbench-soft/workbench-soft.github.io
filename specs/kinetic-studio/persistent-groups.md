# Persistent part groups

## Workflow

- Shift-click, drag a box, or use the Inspector checklist to select editable parts.
- Choose **Group selection** in Build & edit. Give the group a name or use the default.
- Click or tap a grouped part to select and move its group. Use the **Saved groups** picker to select a group from the Inspector.
- Alt-click or use **Select a placed part** to edit one member. Drag the selected member, or use its existing rotation and precise edit controls.
- Choose **Ungroup** to remove the group and keep its parts, settings, positions and connections.

## Saved design

A group contains at least two editable parts. A part can belong to one group. To regroup parts, ungroup them first. Groups are blueprint metadata with no simulation effect. They travel with local projects, shared snapshots and blueprint backups. Existing blueprints open without groups.

Deleting a part removes it from its group. Groups with fewer than two remaining members are removed. Duplicating or copying all members copies the group with fresh IDs. Copying a subset leaves those copies ungrouped. Creation, ungrouping and deletion use the existing saved revision workflow and shared-room Undo and Redo.

## Acceptance

Verify selection and individual transforms in a real workshop. Reload a saved local project, verify shared peer state and history, and check group metadata through backup and copy/paste. Exercise keyboard and touch control paths.
