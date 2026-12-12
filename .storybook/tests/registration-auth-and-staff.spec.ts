import { test, expect } from '@playwright/test';

test('Registration Family Wizard toggles gathersystem_registration via Storybook top toolbar', async ({
  page,
}) => {
  await page.goto('/?path=/story/features-registration-family-wizard--default');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_registration',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(toolbarFlag).toBeVisible();
  await expect(toolbarFlag).toContainText('gathersystem_registration');
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(page.getByText('The Storybook Manager UI encountered an error')).toHaveCount(0);
});

test('Auth Account Entry toggles gathersystem_account_entry via Storybook top toolbar', async ({
  page,
}) => {
  await page.goto('/?path=/story/features-auth-account-entry--default');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_account_entry',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(canvas.getByRole('button', { name: /Email me a secure link/i })).toBeVisible();
});

test('Auth Access Denied toggles gathersystem_auth via Storybook top toolbar', async ({ page }) => {
  await page.goto('/?path=/story/features-auth-access-denied--signed-in');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_auth',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByText('Access Denied')).toBeVisible();
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(canvas.getByText('Access Denied')).toBeVisible();
});

test('Staff Events toggles gathersystem_admin shell via Storybook top toolbar', async ({ page }) => {
  await page.goto('/?path=/story/features-staff-events--populated');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', {
    name: 'Toggle feature flag gathersystem_admin',
  });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByText('Sunday School').first()).toBeVisible();

  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(canvas.getByText('Sunday School').first()).toBeVisible();
});
