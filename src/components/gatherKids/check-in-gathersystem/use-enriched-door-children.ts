'use client';

import { useMemo } from 'react';
import { parseISO, differenceInYears } from 'date-fns';
import type {
	Attendance,
	Child,
	EmergencyContact,
	Guardian,
	Household,
	Incident,
} from '@/lib/types';
import type { EnrichedChild } from '@/components/gatherKids/check-in-view';

interface UseEnrichedDoorChildrenParams {
	children: Child[];
	todaysAttendance: Attendance[];
	todaysIncidents: Incident[];
	incidentsLoading: boolean;
	allGuardians: Guardian[];
	allHouseholds: Household[];
	allEmergencyContacts: EmergencyContact[];
}

export function useEnrichedDoorChildren({
	children,
	todaysAttendance,
	todaysIncidents,
	incidentsLoading,
	allGuardians,
	allHouseholds,
	allEmergencyContacts,
}: UseEnrichedDoorChildrenParams): EnrichedChild[] {
	return useMemo<EnrichedChild[]>(() => {
		if (!children || !todaysAttendance || !todaysIncidents || incidentsLoading)
			return [];

		const attendanceByChild = new Map<string, Attendance[]>();
		todaysAttendance.forEach((a) => {
			if (!attendanceByChild.has(a.child_id)) {
				attendanceByChild.set(a.child_id, []);
			}
			attendanceByChild.get(a.child_id)!.push(a);
		});

		const incidentsByChild = new Map<string, Incident[]>();
		todaysIncidents.forEach((i) => {
			if (!incidentsByChild.has(i.child_id)) {
				incidentsByChild.set(i.child_id, []);
			}
			incidentsByChild.get(i.child_id)!.push(i);
		});

		const householdIds = children.map((c) => c.household_id);

		const relevantGuardians = allGuardians.filter((g) =>
			householdIds.includes(g.household_id)
		);
		const relevantHouseholds = allHouseholds.filter((h) =>
			householdIds.includes(h.household_id)
		);
		const relevantEmergencyContacts = allEmergencyContacts.filter((ec) =>
			householdIds.includes(ec.household_id)
		);

		const guardianMap = new Map<string, Guardian[]>();
		relevantGuardians.forEach((g) => {
			if (!guardianMap.has(g.household_id)) {
				guardianMap.set(g.household_id, []);
			}
			guardianMap.get(g.household_id)!.push(g);
		});

		const householdMap = new Map<string, Household>();
		relevantHouseholds.forEach((h) => {
			householdMap.set(h.household_id, h);
		});

		const emergencyContactMap = new Map<string, EmergencyContact>();
		relevantEmergencyContacts.forEach((ec) => {
			emergencyContactMap.set(ec.household_id, ec);
		});

		return children.map((c) => {
			const activeAttendance =
				attendanceByChild.get(c.child_id)?.find((a) => !a.check_out_at) || null;
			const childIncidents = incidentsByChild.get(c.child_id) || [];
			const guardians = guardianMap.get(c.household_id) || [];
			const household = householdMap.get(c.household_id) || null;
			const emergencyContact = emergencyContactMap.get(c.household_id) || null;

			return {
				...c,
				activeAttendance,
				guardians,
				household,
				emergencyContact,
				incidents: childIncidents,
				age: c.dob ? differenceInYears(new Date(), parseISO(c.dob)) : null,
			};
		});
	}, [
		children,
		todaysAttendance,
		todaysIncidents,
		incidentsLoading,
		allGuardians,
		allHouseholds,
		allEmergencyContacts,
	]);
}
