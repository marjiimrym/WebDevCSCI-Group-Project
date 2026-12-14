// AI-assisted - see AI-USAGE.md #16.
import { navigation } from '../../src/data/navigation.js';

export const mainNav = (page) => page.getByRole('navigation', { name: 'Main', exact: true });

// Follow a main navigation link the way a visitor does: open its group first if it has one.
export async function followNavLink(page, label) {
  const nav = mainNav(page);
  const group = navigation.find((entry) => entry.items?.some((item) => item.label === label));
  if (group) {
    const button = nav.getByRole('button', { name: group.label, exact: true });
    if (await button.getAttribute('aria-expanded') === 'false') await button.click();
  }
  await nav.getByRole('link', { name: label, exact: true }).click();
}
