# Persistent part groups

## Workflow

- Shift-click, drag a box, or use the Inspector checklist to select editable parts.
- Right-click a selected part and choose **Group selection**. With the canvas focused, Shift+F10 opens the same menu. Right-drag still moves the view.
- In **Build & edit**, enter an optional group name and choose **Group selection**.
- Click or tap a grouped part to select and move its group. Use the **Saved groups** picker to select a group from the Inspector.
- Alt-click or use **Edit one member** to edit one member. Drag the selected member, or use its existing rotation and precise edit controls.
- Choose **Ungroup** from the context menu or Inspector to remove the group and keep its parts, settings, positions and connections.

## Saved design

A group contains at least two editable parts. A part can belong to one group. To regroup parts, ungroup them first. Groups are blueprint metadata with no simulation effect. They travel with local projects, shared snapshots and blueprint backups. Existing blueprints open without groups.

Deleting a part removes it from its group. Groups with fewer than two remaining members are removed. Duplicating or copying all members copies the group with fresh IDs. Copying a subset leaves those copies ungrouped. Creation, ungrouping and deletion use the existing saved revision workflow and shared-room Undo and Redo.

## Acceptance

Verify selection and individual transforms in a real workshop. Reload a saved local project, verify shared peer state and history, and check group metadata through backup and copy/paste. Exercise keyboard and touch control paths.
