// AI-assisted - see AI-USAGE.md #16.
import { test, expect } from '@playwright/test';
import { mockNasa } from './nasa-mocks.js';
import { followNavLink, mainNav } from './nav-helpers.js';

const destinations = [
  ['Explore', '/explore', 'Explore'], ['Asteroids', '/asteroids', 'Explore'], ['Gallery', '/gallery', 'Explore'], ['Compare', '/compare', 'Explore'],
  ['Favourites', '/favourites', 'My Space'],
  ['Daily Image', '/apod', 'Discover'], ['Space Weather', '/space-weather', 'Discover'], ['Events', '/events', 'Discover'],
  ['Missions', '/missions', 'Missions'], ['About', '/about', 'About'],
];
const groupButton = (page, name) => mainNav(page).getByRole('button', { name, exact: true });
const navLink = (page, name) => mainNav(page).getByRole('link', { name, exact: true });

test.beforeEach(async ({ page }) => {
  await mockNasa(page);
});

for (const width of [1440, 390]) {
  test(`every destination is reachable and marked as current at ${width}px`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await expect(mainNav(page).locator('.is-active')).toHaveCount(0);
    for (const [label, path, topLevel] of destinations) {
      if (width < 961) await mainNav(page).getByRole('button', { name: 'Menu' }).click();
      await followNavLink(page, label);
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.locator('main h1')).toBeVisible();
      await expect(mainNav(page).locator('.site-nav__link.is-active')).toHaveText(topLevel);
      await expect(mainNav(page).locator('a[aria-current="page"]')).toHaveAttribute('href', path);
      await expect(mainNav(page).locator('button[aria-expanded="true"]')).toHaveCount(0);
    }
    await page.locator('.site-header .brand').click();
    await expect(page).toHaveURL(/\/$/);
    expect(errors).toEqual([]);
  });
}

test('dropdowns close on a second click, an outside click and when another one opens', async ({ page }) => {
  await page.goto('/about');
  await expect(navLink(page, 'Asteroids')).toBeHidden();
  await groupButton(page, 'Explore').click();
  await expect(navLink(page, 'Asteroids')).toBeVisible();
  await groupButton(page, 'Explore').click();
  await expect(navLink(page, 'Asteroids')).toBeHidden();

  await groupButton(page, 'Explore').click();
  await groupButton(page, 'Discover').click();
  await expect(navLink(page, 'Events')).toBeVisible();
  await expect(navLink(page, 'Asteroids')).toBeHidden();

  await page.mouse.click(200, 600);
  await expect(navLink(page, 'Events')).toBeHidden();
  await expect(page).toHaveURL(/\/about$/);
});

test('dropdowns work from the keyboard', async ({ page }) => {
  await page.goto('/about');
  await groupButton(page, 'Discover').focus();
  // Closed links are not in the Tab order.
  await page.keyboard.press('Tab');
  await expect(navLink(page, 'Missions')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(navLink(page, 'Daily Image')).toBeFocused();
  await expect(navLink(page, 'Daily Image')).toHaveAccessibleDescription('NASA’s astronomy picture of the day');
  await page.keyboard.press('Escape');
  await expect(groupButton(page, 'Discover')).toBeFocused();
  await expect(groupButton(page, 'Discover')).toHaveAttribute('aria-expanded', 'false');

  // Tabbing past the last link closes the dropdown.
  await page.keyboard.press('Space');
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  await expect(navLink(page, 'Missions')).toBeFocused();
  await expect(navLink(page, 'Events')).toBeHidden();
});

test('the compact menu expands the current section, fits short screens and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/events');
  const menu = mainNav(page).getByRole('button', { name: 'Menu' });
  await expect(navLink(page, 'About')).toBeHidden();
  await menu.click();
  await expect(navLink(page, 'Events')).toBeVisible();
  await groupButton(page, 'Explore').click();
  await expect(navLink(page, 'Asteroids')).toBeVisible();
  await expect(navLink(page, 'Events')).toBeHidden();
  await expect(mainNav(page).getByRole('button', { name: 'Log in' })).toBeInViewport({ ratio: 1 });
  await navLink(page, 'About').scrollIntoViewIfNeeded();
  await expect(navLink(page, 'About')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  for (const target of await mainNav(page).locator('a:visible, button:visible').all()) {
    expect((await target.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  await page.keyboard.press('Escape');
  await expect(navLink(page, 'About')).toBeHidden();
  await expect(menu).toBeFocused();
});

test('the header stays on one line with nothing overlapping', async ({ page }) => {
  await page.goto('/about');
  for (const width of [1600, 1280, 1100, 1024, 961, 960, 768, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const { gaps, overflow } = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.site-header .brand, .nav-toggle, .site-nav__list > li, .site-nav__auth')]
        .filter((element) => element.checkVisibility({ visibilityProperty: true }))
        .map((element) => element.getBoundingClientRect());
      return {
        gaps: boxes.slice(1).map((box, index) => box.left - boxes[index].right),
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    expect(Math.min(...gaps), `${width}px`).toBeGreaterThanOrEqual(0);
    expect(overflow, `${width}px`).toBe(false);
  }
});

for (const width of [1440, 390]) {
  test(`the login dialog opens and returns focus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/about');
    const menu = mainNav(page).getByRole('button', { name: 'Menu' });
    if (width < 961) await menu.click();
    const login = mainNav(page).getByRole('button', { name: 'Log in' });
    await login.click();
    await expect(page.getByRole('dialog', { name: 'Log in' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(width < 961 ? menu : login).toBeFocused();
  });
}

test('logging in shows the account in My Space, and logging out restores Log in', async ({ page }) => {
  const email = 'pilot@example.com';
  await page.route('https://identitytoolkit.googleapis.com/**', (route) => route.fulfill({
    json: route.request().url().includes('signInWithPassword')
      ? { localId: 'pilot', email, idToken: 'header.e30.signature', refreshToken: 'refresh', expiresIn: '3600' }
      : { users: [{ localId: 'pilot', email }] },
  }));
  await page.route('https://firestore.googleapis.com/**', (route) => route.abort());

  await page.goto('/about');
  await mainNav(page).getByRole('button', { name: 'Log in' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('not-a-real-password');
  await page.getByRole('dialog').getByRole('button', { name: 'Log in' }).click();

  const logout = mainNav(page).getByRole('button', { name: 'Log out' });
  await expect(logout).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await groupButton(page, 'My Space').click();
  await expect(mainNav(page).getByText(email)).toBeVisible();
  await page.screenshot({ path: 'test-results/nav-signed-in.png' });
  await logout.click();
  await expect(mainNav(page).getByRole('button', { name: 'Log in' })).toBeVisible();
  await expect(mainNav(page).getByText(email)).toHaveCount(0);
});
