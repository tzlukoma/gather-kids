import { test, expect } from '@playwright/test';

test('catalog renders every story and docs page without external requests', async ({ page, request }) => {
  test.setTimeout(120_000);
  const external: string[] = [];
  const errors: string[] = [];
  page.on('request', req => {
    if (!req.url().startsWith('http://127.0.0.1:6006/') && !req.url().startsWith('data:')) external.push(req.url());
  });
  page.on('pageerror', error => errors.push(error.message));
  const index = await (await request.get('/index.json')).json();
  for (const entry of Object.values(index.entries) as { id: string; type: string }[]) {
    await page.goto(`/iframe.html?id=${entry.id}&viewMode=${entry.type === 'docs' ? 'docs' : 'story'}`);
    await expect(
      page.locator(entry.type === 'docs' ? '.sbdocs-content' : '#storybook-root > *').first(),
      `story/docs entry ${entry.id} should render visible content`
    ).toBeVisible();
    await expect(
      page.locator('.sb-errordisplay'),
      `story/docs entry ${entry.id} should render without error display`
    ).not.toBeVisible();
  }
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

for (const width of [1280, 390]) {
  test(`components, fonts, keyboard and tokens at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/iframe.html?id=components-actions-button--default&viewMode=story');
    const button = page.getByRole('button', { name: 'Save changes' });
    await expect(button).toBeVisible();
    await expect(button).toHaveCSS('background-color', 'rgb(1, 144, 146)');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.fonts.check('400 14px "Work Sans"'))).toBe(true);
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toBeFocused();
    await page.goto('/iframe.html?id=components-actions-button--disabled&viewMode=story');
    await expect(page.getByRole('button')).toBeDisabled();
    await page.goto('/iframe.html?id=components-forms-input--default&viewMode=story');
    await expect(page.getByRole('textbox')).toHaveValue('Synthetic Example');
    await page.goto('/iframe.html?id=components-forms-input--validation-error&viewMode=story');
    await expect(page.getByRole('textbox')).toHaveAccessibleDescription('Enter a display name.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/storybook-input-${width}.png` });
  });
}

test('sidebar exposes the four scalable sections', async ({ page }) => {
  await page.goto('/?path=/docs/introduction-overview--docs');
  for (const section of ['Introduction', 'Foundations', 'Components', 'Features']) {
    await expect(page.getByRole('row', { name: section, exact: true })).toBeVisible();
  }
  await expect(page.locator('[aria-level="1"]')).toHaveText(['Introduction', 'Foundations', 'Components', 'Features']);
  await expect(page.frameLocator('#storybook-preview-iframe').getByRole('heading', { name: 'gatherKids UI catalog' })).toBeVisible();
  await page.screenshot({ path: 'test-results/storybook-catalog-desktop.png', fullPage: true });
});


test('query cache resets when switching stories and navigation stays mocked', async ({ page }) => {
  await page.goto('/?path=/story/introduction-environment--ready');
  const canvas = page.frameLocator('#storybook-preview-iframe');
  await expect(canvas.getByText('Storybook Admin · ADMIN · 2026-12-06')).toBeVisible();
  await expect(canvas.getByRole('img', { name: 'Synthetic fixture icon' })).toBeVisible();
  await canvas.getByRole('button', { name: 'Seed local cache' }).click();
  await expect(canvas.getByText('synthetic cached data')).toBeVisible();
  await page.getByRole('row', { name: 'Fresh Cache', exact: true }).click();
  await expect(canvas.getByText('Cache empty')).toBeVisible();
  await expect(canvas.getByText('Mock route: /storybook')).toBeVisible();
});
