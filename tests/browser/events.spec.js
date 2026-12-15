// AI-assisted - see AI-USAGE.md #13
import { test, expect } from '@playwright/test';

const month = (page) => page.getByLabel('Month', { exact: true });

test('events: type filter and month are kept in the URL and survive a refresh', async ({ page }) => {
  await page.goto('/events');
  await expect(page).toHaveTitle('Celestial Events | Cosmic Explorer');
  await expect(month(page)).toHaveValue('0');
  await expect(page.locator('#results-title')).toHaveText(/^Showing \d+ events in 2027$/);

  await month(page).selectOption('1');
  await expect(page).toHaveURL(/month=1/);
  await expect(page.locator('#results-title')).toHaveText('Showing 4 events in January 2027');
  await expect(page.getByRole('heading', { name: 'January', level: 3 })).toBeVisible();

  await page.locator('label.chip', { hasText: 'Meteor showers' }).click();
  await expect(page).toHaveURL(/type=meteor/);
  await expect(page.locator('#results-title')).toHaveText('Showing 1 event in January 2027');

  await month(page).selectOption('2');
  await expect(page).toHaveURL(/month=2/);
  await expect(page.locator('#results-title')).toHaveText(/in February 2027$/);

  await page.reload();
  await expect(month(page)).toHaveValue('2');
  await expect(page.locator('#results-title')).toHaveText(/in February 2027$/);
  await expect(page.getByRole('radio', { name: /Meteor showers/ })).toBeChecked();
});

test('events: search and month narrow the timeline', async ({ page }) => {
  await page.goto('/events?q=wolf');
  await expect(page.locator('#results-title')).toHaveText('Showing 1 event in 2027');
  await expect(page.getByRole('heading', { name: 'Full Moon: Wolf Moon', level: 4 })).toBeVisible();
  await expect(page.locator('.timeline__item', { hasText: 'Wolf Moon' }).locator('time')).toHaveAttribute('datetime', '2027-01-22');

  await month(page).selectOption('1');
  await expect(page.locator('#results-title')).toHaveText('Showing 1 event in January 2027');

  await page.getByRole('button', { name: 'Show the whole year' }).click();
  await expect(page).not.toHaveURL(/month=/);
  await expect(page.locator('#results-title')).toHaveText('Showing 1 event in 2027');
});