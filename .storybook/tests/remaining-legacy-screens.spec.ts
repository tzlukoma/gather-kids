import { test, expect } from '@playwright/test';

test('Guardian Child Detail toggles gathersystem_guardian via Storybook top toolbar', async ({
  page,
}) => {
  await page.goto('/?path=/story/features-guardian-child-detail--populated');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_guardian',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByText('Example Child').first()).toBeVisible();

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(canvas.getByText('Example Child').first()).toBeVisible();
});

test('Staff Reports toggles gathersystem_admin shell via Storybook top toolbar', async ({
  page,
}) => {
  await page.goto('/?path=/story/features-staff-reports--populated');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_admin',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByText('Example Child').first()).toBeVisible();

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(canvas.getByText('Example Child').first()).toBeVisible();
});
