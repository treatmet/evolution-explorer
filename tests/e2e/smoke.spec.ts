import { expect, test } from '@playwright/test';

test('game results show correct and attempted paths', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('ui-overhaul', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Current target species')).toContainText('Pending Selection');
  await expect(page.getByRole('region', { name: 'Decision lens preview' })).toBeVisible();
  await expect(page.getByLabel('Evolution tree canvas')).toBeVisible();

  await page.getByRole('button', { name: 'Minimize species details and game panel' }).click();
  await expect(page.getByText(/Age:/)).toBeHidden();
  await page.getByRole('button', { name: 'Maximize species details and game panel' }).click();
  await expect(page.getByText(/Age:/)).toBeVisible();

  await page.getByRole('button', { name: 'Difficulty quick control' }).click();
  await expect(page.getByLabel('Master difficulty: 55%')).toBeVisible();
  await page.getByRole('button', { name: 'Difficulty quick control' }).click();
  await expect(page.getByLabel('Master difficulty: 55%')).toBeHidden();
  await page.getByRole('button', { name: 'Toggle information and credits' }).click();
  await expect(page.getByRole('region', { name: 'Information and credits' })).toBeVisible();
  await page.getByRole('button', { name: 'Toggle information and credits' }).click();
  await expect(page.getByRole('region', { name: 'Information and credits' })).toBeHidden();
  await page.getByRole('button', { name: 'Start Game' }).click();
  await expect(page.getByRole('button', { name: 'Quit / Score Now' })).toBeVisible();

  await page.getByRole('button', { name: 'Quit / Score Now' }).click();
  await expect(page.getByText('Results', { exact: true })).toBeVisible();
  const pathComparison = page.getByRole('region', { name: 'Path comparison' });
  await expect(pathComparison.getByLabel('Correct path to target')).toBeVisible();
  await expect(pathComparison.getByLabel('Your path')).toBeVisible();
  await expect(pathComparison.getByText('Correct path', { exact: true })).toBeVisible();
  await expect(pathComparison.getByText('Incorrect choices', { exact: true })).toBeVisible();
  await expect(page.getByText('Shared traits:')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Return to Explore' })).toBeVisible();

  await page.getByRole('button', { name: 'Minimize species details and game panel' }).click();
  await expect(page.getByText('Results', { exact: true })).toBeHidden();
  await page.getByRole('button', { name: 'Maximize species details and game panel' }).click();
  await expect(page.getByText('Results', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Return to Explore' }).click();
  await expect(page.getByRole('button', { name: 'Start Game' })).toBeVisible();
});
