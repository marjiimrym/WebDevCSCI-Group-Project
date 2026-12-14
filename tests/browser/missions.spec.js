// AI-assisted - see AI-USAGE.md #14.
import { test, expect } from '@playwright/test';
import { mockNasa } from './nasa-mocks.js';

//Please see AI-USAGE.md for this section

test.beforeEach(async ({ page }) => {
  await mockNasa(page);
});

test('missions page renders ISS Live Tracker, Launches, and Space News tabs cleanly', async ({ page }) => {
  await page.goto('/missions');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Missions, ISS & Space News');

  //first tab responsible for the ISS Live Tracker
  await expect(page.getByText('34.25° S')).toBeVisible();
  await expect(page.getByText('52.19° W')).toBeVisible();
  await expect(page.getByText('432.71 km')).toBeVisible();
  await expect(page.getByText('27,538 km/h')).toBeVisible();
  await expect(page.getByText('Eclipsed')).toBeVisible();
  await expect(page.getByText('4,572 km')).toBeVisible();
  await expect(page.locator('.iss-status')).toBeVisible();
  await expect(page.getByText(/Last update \(UTC\):/)).toBeVisible();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  const mapWidth = await page.locator('.iss-map-svg').evaluate((svg) => Number(svg.getAttribute('viewBox').split(' ')[2]));
  expect(mapWidth).toBeLessThan(1000);
  await page.getByRole('button', { name: 'Follow ISS: Off' }).click();
  await expect(page.getByRole('button', { name: 'Follow ISS: On' })).toHaveAttribute('aria-pressed', 'true');

  //second tab is responsible for the lauches 
  await page.getByRole('tab', { name: 'Launches' }).click();
  await expect(page).toHaveURL(/tab=launches/);
  await expect(page.getByText('Falcon 9 Block 5 | Cygnus CRS-2 NG-25')).toBeVisible();
  await expect(page.getByText('Go for Launch')).toBeVisible();

  //third tab is responsible for all space news
  await page.getByRole('tab', { name: 'Space News' }).click();
  await expect(page).toHaveURL(/tab=news/);
  await expect(page.getByText('Falcon 9 set to launch Cygnus XL to ISS on CRS NG-25 mission')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read Dispatch' })).toBeVisible();

  //mobile application overflow checks
  await page.setViewportSize({ width: 320, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
