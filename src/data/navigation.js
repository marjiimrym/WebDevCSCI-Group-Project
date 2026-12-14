// AI-assisted - see AI-USAGE.md #16.
// Main navigation. An entry with `items` is a dropdown group; an entry with `to` is a direct link.
// `section` marks a link as active for a whole family of pages (object profiles belong to Explore).
export const navigation = [
  {
    id: 'explore',
    label: 'Explore',
    items: [
      { to: '/explore', section: '/objects/', label: 'Explore', description: 'Planets, moons, stars and galaxies', icon: 'planet' },
      { to: '/asteroids', label: 'Asteroids', description: 'Close approaches to Earth', icon: 'asteroid' },
      { to: '/gallery', label: 'Gallery', description: 'Search NASA’s image library', icon: 'gallery' },
      { to: '/compare', label: 'Compare', description: 'Two objects side by side', icon: 'compare' },
    ],
  },
  {
    id: 'my-space',
    label: 'My Space',
    items: [{ to: '/favourites', label: 'Favourites', description: 'Objects you have saved', icon: 'heart' }],
  },
  {
    id: 'discover',
    label: 'Discover',
    items: [
      { to: '/apod', label: 'Daily Image', description: 'NASA’s astronomy picture of the day', icon: 'image' },
      { to: '/space-weather', label: 'Space Weather', description: 'Recent solar flares', icon: 'sun' },
      { to: '/events', label: 'Events', description: 'Eclipses, meteors and moon phases', icon: 'calendar' },
    ],
  },
  { to: '/missions', label: 'Missions' },
  { to: '/about', label: 'About' },
];

export function isActive({ to, section, items }, pathname) {
  if (items) return items.some((item) => isActive(item, pathname));
  return pathname === to || pathname.startsWith(`${to}/`) || (section !== undefined && pathname.startsWith(section));
}
