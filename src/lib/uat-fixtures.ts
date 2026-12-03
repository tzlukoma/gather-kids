import 'server-only';
import { getFlagsDeployEnv } from '@/lib/flags/env';

/**
 * Server-only gate for the synthetic UAT fixture routes (`/uat-fixtures/*`).
 *
 * Allowlist, not denylist — same shape as `areLocalFlagOverridesAllowed` in
 * src/lib/flags/local-flag-overrides.ts: unknown or missing signals fail
 * closed. Enabled only on a Vercel preview deployment (`VERCEL_ENV=preview`,
 * a system env agents cannot set) or an unambiguously local dev/test process.
 *
 * Denylists win over the allowlist: a deploy env of `production`, or a
 * Supabase URL containing the production project ref, refuses the route even
 * when `VERCEL_ENV` says preview (a misconfigured preview pointed at prod).
 * The ref matches the blocklist in scripts/uat/mbaku-fixtures.js.
 */
type Env = Record<string, string | undefined>;

/** Production Supabase project ref — never serve fixtures against it. */
const PROD_SUPABASE_PROJECT_REF = 'loekqsjtvvuuigxwavyq';

/** The only NODE_ENV values the local branch is honoured under. */
const ALLOWED_NODE_ENVS: ReadonlySet<string> = new Set(['development', 'test']);

/** Static process.env reads so Next.js inlines NEXT_PUBLIC_* values. */
function readEnv(override?: Env): Env {
	if (override) return override;
	return {
		NODE_ENV: process.env.NODE_ENV,
		VERCEL_ENV: process.env.VERCEL_ENV,
		NEXT_PUBLIC_DEPLOY_ENV: process.env.NEXT_PUBLIC_DEPLOY_ENV,
		NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
	};
}

export function isUatFixtureRouteEnabled(env?: Env): boolean {
	const source = readEnv(env);

	// Denylists first: whichever signal names production, refuse.
	const deployEnv = getFlagsDeployEnv(source).trim().toLowerCase();
	if (deployEnv === 'production') return false;
	if (source.NEXT_PUBLIC_SUPABASE_URL?.includes(PROD_SUPABASE_PROJECT_REF)) {
		return false;
	}

	// Allowlist (a): Vercel preview deployments, any NODE_ENV.
	if (source.VERCEL_ENV?.trim() === 'preview') return true;

	// Allowlist (b): local dev/test only, and never on a uat deploy env.
	const nodeEnv = source.NODE_ENV?.trim().toLowerCase();
	if (!nodeEnv || !ALLOWED_NODE_ENVS.has(nodeEnv)) return false;
	return deployEnv !== 'uat';
}
