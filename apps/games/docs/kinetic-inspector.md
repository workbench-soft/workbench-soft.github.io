# Kinetic Studio: part inspector

The placed-part selector and selection summary use Preact. The editor
remains the source of truth for selection and the shared blueprint.
Selection options retain their stable IDs; pose-only changes do not
rerender the selection panel or reset its focus.

Physical properties are available in an expandable section for the selected
part, including locked mission fixtures. The panel shows dimensions in
blueprint pixels, movement type, fixture friction and restitution. These
are catalog and solver properties, not measurements of live velocities.

This is an incremental U03/E01 implementation. Existing coordinate,
rotation, connection and simulation controls continue to work through
the existing editor. It does not implement editable physical parameters
or multiselection yet.
