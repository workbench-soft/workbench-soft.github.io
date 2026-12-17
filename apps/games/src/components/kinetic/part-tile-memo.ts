import { Component, h, type ComponentProps } from 'preact';
import { PartTile } from './PartTile.tsx';

type TileProps = ComponentProps<typeof PartTile>;

/** Rows are rebuilt on each render, so a tile compares the row fields it draws. */
export function sameTile(a: TileProps, b: TileProps): boolean {
  return (
    a.row.kind === b.row.kind &&
    a.row.allowed === b.row.allowed &&
    a.row.available === b.row.available &&
    a.row.label === b.row.label &&
    a.compact === b.compact &&
    a.selected === b.selected &&
    a.favorite === b.favorite &&
    a.visible === b.visible &&
    a.canEdit === b.canEdit &&
    a.onSelect === b.onSelect &&
    a.onFavorite === b.onFavorite
  );
}

/** A search keystroke changes few tiles; the other 300 skip their render. */
export class MemoPartTile extends Component<TileProps> {
  override shouldComponentUpdate(next: TileProps) {
    return !sameTile(this.props, next);
  }
  render(props: TileProps) {
    return h(PartTile, props);
  }
}
