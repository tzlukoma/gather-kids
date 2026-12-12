import { test, expect } from '@playwright/test';

test('Door Check-In toggles gathersystem_door via Controls and Storybook top toolbar', async ({ page }) => {
  await page.goto('/?path=/story/features-door-check-in--populated');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', { name: 'Toggle feature flag gathersystem_door' });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByText('Example Child').first()).toBeVisible();
  await expect(toolbarFlag).toBeVisible();
  await expect(toolbarFlag).toContainText('gathersystem_door');
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(canvas.getByRole('heading', { name: 'Child Check-In & Out' })).toBeVisible();
  await expect(canvas.getByText('Example Child').first()).toBeVisible();
});

test('Safety Incidents toggles gathersystem_incidents via Controls and Storybook top toolbar', async ({ page }) => {
  await page.goto('/?path=/story/features-safety-incidents--populated');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_incidents',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByText('Example Child').first()).toBeVisible();
  await expect(toolbarFlag).toBeVisible();
  await expect(toolbarFlag).toContainText('gathersystem_incidents');
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(canvas.getByText('Example Child').first()).toBeVisible();
});
