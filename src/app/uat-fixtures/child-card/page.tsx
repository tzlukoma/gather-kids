import { notFound } from 'next/navigation';
import { isUatFixtureRouteEnabled } from '@/lib/uat-fixtures';
import { UatChildCardClient } from './card-client';
import { CHILD_CARD_FIXTURES, type ChildCardFixtureVariant } from './fixture';

// Gate must run per-request; never statically prerender this route.
export const dynamic = 'force-dynamic';

export default async function UatChildCardPage({
	searchParams,
}: {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
	if (!isUatFixtureRouteEnabled()) {
		notFound();
	}

	// Allowlist: unknown or repeated variants fall back to 'full'.
	const raw = (await searchParams).variant;
	const variant: ChildCardFixtureVariant = raw === 'empty' ? 'empty' : 'full';

	return <UatChildCardClient child={CHILD_CARD_FIXTURES[variant]} />;
}
