/** A bare Kinetic address is a menu, not an implicit room allocation. */
export function opensWorkshop(url: URL) {
  return ['room', 'draft', 'new'].some((key) => url.searchParams.has(key)) || url.searchParams.get('resume') === '1';
}
