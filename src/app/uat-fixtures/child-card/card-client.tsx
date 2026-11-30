'use client';

import { ChildCard } from '@/components/gatherKids/child-card';
import type { EnrichedChild } from '@/components/gatherKids/check-in-view';

const noop = () => {};

/**
 * Client wrapper for the UAT fixture route: ChildCard takes function props,
 * which a server component cannot pass. All handlers are no-ops — the route
 * is read-only and must never mutate anything. The max-w container keeps the
 * w-80 popover inside a 390px viewport for mobile screenshots.
 */
export function UatChildCardClient({ child }: { child: EnrichedChild }) {
	return (
		<main id="main-content" className="mx-auto max-w-sm p-4">
			<ChildCard
				child={child}
				selectedEvent=""
				onCheckIn={noop}
				onCheckout={noop}
				onViewIncidents={noop}
				onUpdatePhoto={noop}
				onViewPhoto={noop}
				canUpdatePhoto={false}
			/>
		</main>
	);
}
