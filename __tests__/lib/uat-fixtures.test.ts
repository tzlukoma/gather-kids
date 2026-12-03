jest.mock('server-only', () => ({}));

import { isUatFixtureRouteEnabled } from '@/lib/uat-fixtures';

const UAT_SUPABASE_URL = 'https://gekouvbeujfkiaorshim.supabase.co';
const PROD_SUPABASE_URL = 'https://loekqsjtvvuuigxwavyq.supabase.co';

/** A permissive Vercel preview environment, as a starting point. */
const preview = (extra: Record<string, string | undefined> = {}) => ({
	NODE_ENV: 'production',
	VERCEL_ENV: 'preview',
	NEXT_PUBLIC_DEPLOY_ENV: 'uat',
	NEXT_PUBLIC_SUPABASE_URL: UAT_SUPABASE_URL,
	...extra,
});

/** A permissive local dev environment, as a starting point. */
const local = (extra: Record<string, string | undefined> = {}) => ({
	NODE_ENV: 'development',
	...extra,
});

describe('isUatFixtureRouteEnabled — allowlist', () => {
	it('allows a Vercel preview with deployEnv=uat and a UAT Supabase URL', () => {
		expect(isUatFixtureRouteEnabled(preview())).toBe(true);
	});

	it('allows a preview even without NEXT_PUBLIC_DEPLOY_ENV set', () => {
		expect(
			isUatFixtureRouteEnabled(
				preview({ NEXT_PUBLIC_DEPLOY_ENV: undefined })
			)
		).toBe(true);
	});

	it('allows local development and test with no deploy env set', () => {
		expect(isUatFixtureRouteEnabled(local())).toBe(true);
		expect(isUatFixtureRouteEnabled(local({ NODE_ENV: 'test' }))).toBe(true);
	});

	it('allows local dev/test with an explicit development deploy env', () => {
		expect(
			isUatFixtureRouteEnabled(local({ NEXT_PUBLIC_DEPLOY_ENV: 'development' }))
		).toBe(true);
	});
});

describe('isUatFixtureRouteEnabled — denylists win over the allowlist', () => {
	it('refuses VERCEL_ENV=production even with everything else permissive', () => {
		expect(
			isUatFixtureRouteEnabled(
				local({ VERCEL_ENV: 'production', NODE_ENV: 'development' })
			)
		).toBe(false);
		expect(
			isUatFixtureRouteEnabled(preview({ VERCEL_ENV: 'production' }))
		).toBe(false);
	});

	it('refuses deployEnv=production even when VERCEL_ENV says preview', () => {
		expect(
			isUatFixtureRouteEnabled(
				preview({ NEXT_PUBLIC_DEPLOY_ENV: 'production' })
			)
		).toBe(false);
	});

	it('refuses a preview pointed at the production Supabase project ref', () => {
		expect(
			isUatFixtureRouteEnabled(
				preview({ NEXT_PUBLIC_SUPABASE_URL: PROD_SUPABASE_URL })
			)
		).toBe(false);
	});

	it('refuses local dev pointed at the production Supabase project ref', () => {
		expect(
			isUatFixtureRouteEnabled(
				local({ NEXT_PUBLIC_SUPABASE_URL: PROD_SUPABASE_URL })
			)
		).toBe(false);
	});

	it('refuses deployEnv=uat on the local dev/test branch', () => {
		expect(
			isUatFixtureRouteEnabled(local({ NEXT_PUBLIC_DEPLOY_ENV: 'uat' }))
		).toBe(false);
		expect(
			isUatFixtureRouteEnabled(
				local({ NODE_ENV: 'test', VERCEL_ENV: 'uat' })
			)
		).toBe(false);
	});

	it('refuses forbidden deploy envs regardless of casing or padding', () => {
		expect(
			isUatFixtureRouteEnabled(
				preview({ NEXT_PUBLIC_DEPLOY_ENV: '  PRODUCTION  ' })
			)
		).toBe(false);
		expect(
			isUatFixtureRouteEnabled(local({ NEXT_PUBLIC_DEPLOY_ENV: 'UAT' }))
		).toBe(false);
	});
});

describe('isUatFixtureRouteEnabled — fails closed on unknown signals', () => {
	it('refuses VERCEL_ENV unset with NODE_ENV=production (CI / next start)', () => {
		expect(
			isUatFixtureRouteEnabled({
				NODE_ENV: 'production',
				NEXT_PUBLIC_SUPABASE_URL: UAT_SUPABASE_URL,
			})
		).toBe(false);
	});

	// Allowlist regression case from local-flag-overrides.ts: anything not
	// positively recognised as dev or test must be refused, not merely
	// "not production".
	it.each(['uat', 'staging', 'preview', 'qa', 'Production', '', '  '])(
		'refuses unrecognised NODE_ENV %p without a preview signal',
		(nodeEnv) => {
			expect(isUatFixtureRouteEnabled(local({ NODE_ENV: nodeEnv }))).toBe(
				false
			);
		}
	);

	it('refuses a missing NODE_ENV without a preview signal', () => {
		expect(isUatFixtureRouteEnabled({})).toBe(false);
	});

	it('refuses an empty environment entirely', () => {
		expect(isUatFixtureRouteEnabled({})).toBe(false);
	});

	it('refuses a misspelled VERCEL_ENV value', () => {
		expect(
			isUatFixtureRouteEnabled({
				NODE_ENV: 'production',
				VERCEL_ENV: 'Preview',
			})
		).toBe(false);
	});
});
