import { test, expect } from '@playwright/test';

for (const flagOn of [false, true]) {
  const variant = flagOn ? 'GatherSystem' : 'Legacy';
  for (const scenario of ['populated', 'empty', 'loading', 'error']) {
    test(`dashboard (${variant}, gathersystem_admin=${flagOn}): ${scenario}`, async ({ page }) => {
      const mocked: boolean[] = [];
      page.on('response', response => {
        if (response.url().includes('/__storybook__/dashboard')) mocked.push(response.fromServiceWorker());
      });
      await page.goto(
        `/iframe.html?id=features-administration-dashboard--${scenario}&args=gathersystem_admin:${flagOn}&viewMode=story`
      );
      await expect(page.getByRole('region', { name: variant })).toBeVisible();
      if (scenario === 'loading') {
        await expect(page.locator('.animate-pulse').first()).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).not.toBeVisible();
      } else {
        await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toBeVisible();
        if (scenario === 'populated') {
          await expect(page.getByRole('cell', { name: 'Example Child', exact: true })).toBeVisible();
          await expect(page.getByText('12', { exact: false }).first()).toBeVisible();
        } else {
          await expect(page.getByText(/No unacknowledged incidents/)).toBeVisible();
        }
        expect(mocked.length).toBeGreaterThan(0);
        expect(mocked.every(Boolean)).toBe(true);
      }
    });
  }
}

test('Controls and Storybook top toolbar toggle gathersystem_admin without touching live UI canvas', async ({ page }) => {
  await page.goto('/?path=/story/features-administration-dashboard--populated');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  const toolbarFlag = page.getByRole('switch', { name: 'Toggle feature flag gathersystem_admin' });

  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(canvas.getByRole('cell', { name: 'Example Child' })).toBeVisible();
  await expect(toolbarFlag).toBeVisible();
  await expect(toolbarFlag).toContainText('gathersystem_admin');
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  // Toggle ON via Controls switch
  await page.getByRole('switch', { name: 'gathersystem_admin', exact: true }).dispatchEvent('click');
  await expect(canvas.getByRole('region', { name: 'GatherSystem' })).toBeVisible();
  await expect(toolbarFlag).toContainText('ON · GatherSystem');
  await expect(canvas.getByRole('cell', { name: 'Example Child' })).toBeVisible();

  // Local acknowledgement mutates mock cache only
  await canvas.getByRole('button', { name: 'Acknowledge' }).click();
  await expect(canvas.getByRole('cell', { name: 'Example Child' })).toHaveCount(0);

  // Toggle back OFF via Storybook top toolbar pill
  await toolbarFlag.click();
  await expect(canvas.getByRole('region', { name: 'Legacy' })).toBeVisible();
  await expect(toolbarFlag).toContainText('OFF · Legacy');

  // Toolbar pill hides on unflagged component stories
  await page.goto('/?path=/story/components-actions-button--default');
  await expect(toolbarFlag).toHaveCount(0);
});

test('unhandled API requests are rejected by MSW', async ({ page }) => {
  await page.goto('/iframe.html?id=features-administration-dashboard--populated&viewMode=story');
  await expect(page.getByRole('cell', { name: 'Example Child', exact: true })).toBeVisible();
  expect(await page.evaluate(async () => {
    try { return (await fetch('/__storybook__/unhandled')).status; }
    catch { return 0; }
  })).toBe(500);
});
