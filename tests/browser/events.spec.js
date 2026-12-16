// AI-assisted - see AI-USAGE.md #13
import { test, expect } from '@playwright/test';


test('events: invalid URL parameters fall back to the defaults', async ({ page }) => {
  await page.goto('/events?month=13&type=bogus&day=99');
  await expect(page.locator('#calendar-title')).toHaveText('January 2027');
  await expect(page.getByRole('radio', { name: /^All/ })).toBeChecked();
  await expect(page.getByRole('button', { name: 'Show the whole month' })).toHaveCount(0);
});

test('events: the month select and arrows stop at the ends of the year', async ({ page }) => {
  await page.goto('/events');
  await expect(page.getByRole('button', { name: 'Previous month', exact: true })).toBeDisabled();

  await page.getByLabel('Month', { exact: true }).selectOption('12');
  await expect(page).toHaveURL(/month=12/);
  await expect(page.locator('#calendar-title')).toHaveText('December 2027');
  await expect(page.getByRole('button', { name: 'Next month', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Previous month, November' })).toBeEnabled();
});