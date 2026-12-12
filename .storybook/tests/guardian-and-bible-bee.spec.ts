import { test, expect } from '@playwright/test';

test('Guardian Home toggles gathersystem_guardian via Storybook top toolbar', async ({ page }) => {
  await page.goto('/?path=/story/features-guardian-home--populated');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_guardian',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByText('Example Child').first()).toBeVisible();
  await expect(toolbarFlag).toBeVisible();
  await expect(toolbarFlag).toContainText('gathersystem_guardian');
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(canvas.getByText('Example Child').first()).toBeVisible();
});

test('Bible Bee Child Progress toggles gathersystem_bible_bee_household via Storybook top toolbar', async ({
  page,
}) => {
  await page.goto('/?path=/story/features-bible-bee-child-progress--populated');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_bible_bee_household',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByText('Proverbs 3:5').first()).toBeVisible();
  await expect(toolbarFlag).toBeVisible();
  await expect(toolbarFlag).toContainText('gathersystem_bible_bee_household');
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(canvas.getByText('Psalm 119:105').first()).toBeVisible();
});
