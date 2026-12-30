jest.mock('@playwright/test', () => ({
	test: { describe: jest.fn(), skip: jest.fn() },
	expect: () => ({
		toBeVisible: jest.fn().mockResolvedValue(undefined),
		toBeEnabled: jest.fn().mockResolvedValue(undefined),
		toHaveValue: jest.fn().mockResolvedValue(undefined),
	}),
}));

import type { Page } from '@playwright/test';
import { loginWithPassword, waitForPostLoginRoute } from '../../e2e/utils/r1-helpers';

describe('issue #612: r1-helpers login and post-login hardening', () => {
	it('retries filling and clicking Sign In once if hydration swallows the first click', async () => {
		const fillEmail = jest.fn().mockResolvedValue(undefined);
		const fillPassword = jest.fn().mockResolvedValue(undefined);
		const clickSignIn = jest.fn().mockResolvedValue(undefined);

		let waitCalls = 0;
		const mockPage = {
			goto: jest.fn().mockResolvedValue(undefined),
			url: jest.fn().mockReturnValue('http://localhost:9002/login'),
			locator: jest.fn((selector: string) => {
				if (selector === '#email') return { fill: fillEmail };
				if (selector === '#password') return { fill: fillPassword };
				return { allInnerTexts: jest.fn().mockResolvedValue([]) };
			}),
			getByRole: jest.fn().mockReturnValue({ click: clickSignIn }),
			waitForResponse: jest.fn().mockImplementation(() => {
				waitCalls += 1;
				if (waitCalls === 1) {
					return Promise.reject(new Error('Timeout 10000ms exceeded'));
				}
				return Promise.resolve({ url: () => 'http://localhost:54321/auth/v1/token' });
			}),
		} as unknown as Page;

		await loginWithPassword(mockPage, 'guardian@example.com', 'TestPassword123!');

		expect(mockPage.goto).toHaveBeenCalledWith('/login', { waitUntil: 'load' });
		expect(clickSignIn).toHaveBeenCalledTimes(2);
		expect(fillEmail).toHaveBeenCalledTimes(2);
		expect(fillPassword).toHaveBeenCalledTimes(2);
	});

	it('does not retry when the first Sign In click triggers an auth request', async () => {
		const clickSignIn = jest.fn().mockResolvedValue(undefined);
		const mockPage = {
			goto: jest.fn().mockResolvedValue(undefined),
			url: jest.fn().mockReturnValue('http://localhost:9002/login'),
			locator: jest.fn().mockReturnValue({ fill: jest.fn().mockResolvedValue(undefined) }),
			getByRole: jest.fn().mockReturnValue({ click: clickSignIn }),
			waitForResponse: jest.fn().mockResolvedValue({
				url: () => 'http://localhost:54321/auth/v1/token',
			}),
		} as unknown as Page;

		await loginWithPassword(mockPage, 'guardian@example.com', 'TestPassword123!');

		expect(clickSignIn).toHaveBeenCalledTimes(1);
	});

	it('surfaces current URL and visible alerts/toasts when waitForPostLoginRoute times out', async () => {
		const mockPage = {
			waitForURL: jest.fn().mockRejectedValue(new Error('Timeout 45000ms exceeded')),
			url: jest.fn().mockReturnValue('http://localhost:9002/login'),
			locator: jest.fn().mockReturnValue({
				allInnerTexts: jest.fn().mockResolvedValue(['Login Failed Invalid email or password.']),
			}),
		} as unknown as Page;

		await expect(waitForPostLoginRoute(mockPage)).rejects.toThrow(
			/waitForPostLoginRoute timed out while on http:\/\/localhost:9002\/login.*Login Failed Invalid email or password/
		);
	});
});
