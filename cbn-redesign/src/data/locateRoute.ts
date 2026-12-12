import { mainNav, type NavSection } from './navigation'

/** Where a route sits in the menu, preferring the given section when a page is listed twice. */
export function locateRoute(route: string, sectionKey?: string) {
  const sections = mainNav.filter((i): i is { type: 'menu' } & NavSection => i.type === 'menu')
  const own = sections.find((s) => s.key === sectionKey)
  const order = own ? [own, ...sections.filter((s) => s !== own)] : sections
  for (const s of order) {
    for (const g of [s.primary, ...s.secondary]) {
      if (g.items.some((i) => i.to === route)) return { section: s, group: g }
    }
  }
  return own ? { section: own, group: own.primary } : null
}
