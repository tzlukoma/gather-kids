import type { EnrichedChild } from '@/components/gatherKids/check-in-view';

/**
 * Compile-time synthetic fixtures for the UAT-only ChildCard route.
 *
 * Shape mirrors `makeChild` in child-info-popover.test.tsx: 555 phone
 * numbers and @example.com emails only. NEVER put real family data here.
 * No database reads, no auth — the route renders these constants verbatim.
 */
export type ChildCardFixtureVariant = 'full' | 'empty';

/** Age 14: self-checkout block, guardian + emergency contact populated. */
export const FULL_CHILD_FIXTURE: EnrichedChild = {
	child_id: 'uat_child_full',
	household_id: 'uat_hh_1',
	first_name: 'Jordan',
	last_name: 'Example',
	dob: '2012-05-15',
	grade: '9',
	child_mobile: '5551234567',
	allergies: 'none',
	medical_notes: '',
	special_needs: false,
	is_active: true,
	created_at: '2024-01-01T00:00:00Z',
	updated_at: '2024-01-01T00:00:00Z',
	activeAttendance: null,
	guardians: [
		{
			guardian_id: 'uat_g1',
			household_id: 'uat_hh_1',
			first_name: 'Alex',
			last_name: 'Example',
			mobile_phone: '5559876543',
			email: 'alex.guardian@example.com',
			relationship: 'Parent',
			is_primary: true,
			created_at: '2024-01-01T00:00:00Z',
			updated_at: '2024-01-01T00:00:00Z',
		},
	],
	household: {
		household_id: 'uat_hh_1',
		name: 'Example Household',
		primary_email: 'household@example.com',
		created_at: '2024-01-01T00:00:00Z',
		updated_at: '2024-01-01T00:00:00Z',
	},
	emergencyContact: {
		contact_id: 'uat_ec1',
		household_id: 'uat_hh_1',
		first_name: 'Taylor',
		last_name: 'Example',
		mobile_phone: '5555555555',
		relationship: 'Aunt',
	},
	incidents: [],
	age: 14,
};

/** Age 8, no contacts: exercises both popover empty-state strings. */
export const EMPTY_CHILD_FIXTURE: EnrichedChild = {
	...FULL_CHILD_FIXTURE,
	child_id: 'uat_child_empty',
	first_name: 'Riley',
	dob: '2018-03-10',
	grade: '3',
	child_mobile: undefined,
	guardians: [],
	emergencyContact: null,
	age: 8,
};

export const CHILD_CARD_FIXTURES: Record<
	ChildCardFixtureVariant,
	EnrichedChild
> = {
	full: FULL_CHILD_FIXTURE,
	empty: EMPTY_CHILD_FIXTURE,
};
