import { expect, test } from '@playwright/test';

const eras = ['hadean', 'archean', 'proterozoic', 'paleozoic', 'mesozoic', 'cenozoic'];
const ages = [4500, 3900, 1200, 350, 150, 0];

test('game landscapes follow the selected node and reset when returning to explore', async ({ page }) => {
  const nodes = eras.map((era, index) => ({
    id: era,
    parentId: eras[index - 1] ?? null,
    childIds: eras[index + 1] ? [eras[index + 1]] : [],
    kind: 'named-taxon',
    displayName: `${era} lineage`,
    names: { singular: `${era} lineage`, plural: `${era} lineage`, clade: `${era} lineage`, provenance: 'seed' },
    description: `A dated ${era} lineage.`,
    isGameEndpoint: true,
    isTargetEligible: index === eras.length - 1,
    navigationOnly: false,
    extant: true,
    divergenceAgeMa: ages[index],
    traits: [],
    confidence: 'high',
    provenance: []
  }));
  nodes[0]!.childIds.push('wrong-endpoint');
  nodes.push({
    ...nodes.at(-1)!,
    id: 'wrong-endpoint',
    parentId: eras[0]!,
    childIds: [],
    displayName: 'Wrong endpoint',
    names: { singular: 'Wrong endpoint', plural: 'Wrong endpoint', clade: 'Wrong endpoint', provenance: 'seed' },
    isTargetEligible: false
  });
  await page.route('**/data/approved/latest.json', (route) => route.fulfill({
    json: { datasetVersion: 'scenes', fileName: 'dataset-scenes.json', generatedAt: '2026-12-05T00:00:00Z' }
  }));
  await page.route('**/data/approved/dataset-scenes.json', (route) => route.fulfill({
    json: {
      manifest: { datasetVersion: 'scenes', generatedAt: '2026-12-05T00:00:00Z', speciesCount: 1, nodeCount: nodes.length, validationStatus: 'approved' },
      scientificPhylogeny: { datasetVersion: 'scenes', rootId: eras[0], nodesById: Object.fromEntries(nodes.map((node) => [node.id, node])) },
      targets: [{ id: 'cenozoic', scientificName: 'cenozoic lineage', scientificNameNormalized: 'cenozoic lineage' }]
    }
  }));
  await page.setViewportSize({ width: 1365, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const viewport = page.getByRole('main');
  const lens = page.getByRole('region', { name: 'Decision lens preview' });
  const canvas = page.getByLabel('Evolution tree canvas');
  await expect(lens).toContainText('hadean lineage');
  await expect(viewport).toHaveAttribute('data-era', 'explore');
  await expect(page.locator('.mode-indicator')).toHaveCount(0);
  const canvasBox = (await canvas.boundingBox())!;
  const lensBox = (await lens.boundingBox())!;
  expect(canvasBox.x + canvasBox.width).toBeLessThan(lensBox.x);
  expect(lensBox.y + lensBox.height).toBeLessThanOrEqual(900);

  await page.getByRole('button', { name: 'Start Game', exact: true }).click();
  for (const [index, era] of eras.entries()) {
    if (index > 0) {
      await lens.getByRole('button', { name: new RegExp(`^${era} lineage`) }).click();
    }
    await expect(viewport).toHaveAttribute('data-era', era);
    await expect(page.locator('.geological-backdrop')).toHaveClass(`geological-backdrop scene-${era}`);
    await expect(page.getByRole('region', { name: 'Geological time' }).locator('[aria-current="true"]')).toContainText(new RegExp(era, 'i'));
    await expect(lens.getByRole('heading', { name: `${era} lineage`, exact: true })).toBeVisible();
    if (era === 'mesozoic') {
      await page.getByRole('button', { name: 'Backtrack', exact: true }).click();
      await expect(viewport).toHaveAttribute('data-era', 'paleozoic');
      await lens.getByRole('button', { name: /^mesozoic lineage/ }).click();
    }
  }
  await expect(lens.getByText('Results', { exact: true })).toBeVisible();
  await expect(lens).toHaveClass(/victory/);
  await expect(lens.getByRole('status')).toHaveText('Target reached. Perfect path!');
  await expect(lens.getByText('Correct path', { exact: true })).toBeVisible();
  await expect(lens.getByText('Incorrect choices', { exact: true })).toHaveCount(0);
  await expect(lens.getByLabel('Correct path to target')).toHaveCount(0);
  await expect(lens.getByLabel('Your path')).toContainText('cenozoic lineage');
  await expect(lens).toHaveCSS('background-image', /255, 231, 163/);
  const confetti = page.locator('.victory-confetti');
  await expect(confetti).toBeVisible();
  await expect(confetti).toHaveCSS('pointer-events', 'none');
  await expect(confetti.locator('span').first()).toHaveCSS('animation-name', 'victory-confetti-flight');
  const flight = await confetti.locator('span').nth(1).evaluate((particle) => {
    const animation = particle.getAnimations()[0]!;
    const currentTime = animation.currentTime;
    animation.currentTime = 0;
    const launchY = particle.getBoundingClientRect().top;
    animation.currentTime = Number(animation.effect!.getTiming().duration) * 0.45;
    const apexY = particle.getBoundingClientRect().top;
    animation.currentTime = currentTime;
    return { launchY, apexY };
  });
  expect(flight.launchY).toBeGreaterThan(900);
  expect(flight.apexY).toBeLessThan(270);
  await expect(confetti).toHaveCount(0, { timeout: 6000 });
  await lens.getByRole('button', { name: 'Minimize species details and game panel' }).click();
  await lens.getByRole('button', { name: 'Maximize species details and game panel' }).click();
  await expect(lens).toHaveClass(/victory/);
  await expect(confetti).toHaveCount(0);

  await page.getByRole('button', { name: 'Try Again', exact: true }).click();
  await expect(lens).not.toHaveClass(/victory/);
  await expect(confetti).toHaveCount(0);
  await page.getByRole('button', { name: 'Quit / Score Now', exact: true }).click();
  await expect(lens).not.toHaveClass(/victory/);
  await expect(confetti).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Try Again', exact: true }).click();
  for (const era of eras.slice(1)) {
    await lens.getByRole('button', { name: new RegExp(`^${era} lineage`) }).click();
  }
  await expect(lens).toHaveClass(/victory/);
  await expect(confetti).toBeHidden();
  await expect(confetti.locator('span').first()).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: 'Return to Explore', exact: true }).click();
  await expect(lens).not.toHaveClass(/victory/);
  await expect(confetti).toHaveCount(0);
  await expect(viewport).toHaveAttribute('data-era', 'explore');
  await expect(page.locator('.timeline-era.selected')).toHaveCount(0);

  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click();
  await page.getByRole('button', { name: 'Fit entire tree', exact: true }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileCanvas = (await canvas.boundingBox())!;
  const mobileLens = (await lens.boundingBox())!;
  expect(mobileCanvas.height).toBeGreaterThanOrEqual(320);
  expect(mobileLens.y).toBeGreaterThanOrEqual(mobileCanvas.y + mobileCanvas.height);
  expect(mobileLens.x + mobileLens.width).toBeLessThanOrEqual(390);
  const mobileControls = (await page.getByRole('region', { name: 'Inline control bar' }).boundingBox())!;
  expect(mobileControls.x).toBe(0);
  expect(mobileControls.x + mobileControls.width).toBeLessThanOrEqual(390);
  await expect(page.getByRole('button', { name: 'Start Game', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start Game', exact: true }).click();
  for (const name of ['New Target', 'Backtrack', 'Quit / Score Now']) {
    const action = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
    expect(action.x + action.width).toBeLessThanOrEqual(390);
  }
  await lens.getByRole('button', { name: /^Wrong endpoint/ }).click();
  await expect(lens.getByText('Incorrect choices', { exact: true })).toBeVisible();
  await expect(lens.getByLabel('Correct path to target')).toContainText('cenozoic lineage');
  await expect(lens.getByLabel('Your path')).toContainText('Wrong endpoint');
  await expect(lens.getByText('Results', { exact: true })).toBeVisible();
  await expect(lens).not.toHaveClass(/victory/);
  await expect(confetti).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
