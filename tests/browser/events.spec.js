// AI-assisted - see AI-USAGE.md #13
import { test, expect } from '@playwright/test';

test('events: type filter and month are kept in the URL and survive a refresh', async ({ page }) => {
  await page.goto('/events');
  await expect(page).toHaveTitle('Celestial Events | Cosmic Explorer');
  await expect(page.locator('#calendar-title')).toHaveText('January 2027');
  await expect(page.locator('#results-title')).toHaveText('Showing 4 events in January');

  await page.locator('label.chip', { hasText: 'Meteor showers' }).click();
  await expect(page).toHaveURL(/type=meteor/);
  await expect(page.locator('#results-title')).toHaveText('Showing 1 event in January');

  await page.getByRole('button', { name: 'Next month, February' }).click();
  await expect(page).toHaveURL(/month=2/);
  await expect(page.locator('#calendar-title')).toHaveText('February 2027');

  await page.reload();
  await expect(page.locator('#calendar-title')).toHaveText('February 2027');
  await expect(page.getByRole('radio', { name: /Meteor showers/ })).toBeChecked();
});

test('events: search and picking a day narrow the list', async ({ page }) => {
  await page.goto('/events?q=wolf');
  await expect(page.locator('#results-title')).toHaveText('Showing 1 event in January');
  await expect(page.getByRole('heading', { name: 'Full Moon: Wolf Moon' })).toBeVisible();

  await page.getByRole('button', { name: /^January 22, 2027/ }).click();
  await expect(page.locator('#results-title')).toHaveText('Showing 1 event on January 22, 2027');

  await page.getByRole('button', { name: 'Show the whole month' }).click();
  await expect(page.locator('#results-title')).toHaveText('Showing 1 event in January');
});