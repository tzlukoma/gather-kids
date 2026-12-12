import { fn } from 'storybook/test';
import type {
  Child,
  EmergencyContact,
  Guardian,
  Household,
  MinistryEnrollment,
  RegistrationCycle,
} from '../../src/lib/types';
import { serviceDay } from '../fixtures';

export interface HouseholdProfileData {
  household: Household | null;
  guardians: Guardian[];
  emergencyContact: EmergencyContact | null;
  children: (Child & {
    enrollments?: MinistryEnrollment[];
    enrollmentsByCycle: Record<string, MinistryEnrollment[]>;
    age?: number;
  })[];
  registrations: unknown[];
  cycleNames?: Record<string, string>;
  cycleStartDates?: Record<string, string>;
  activeCycleId?: string | null;
}

// Only mock exports are available; importing another DAL function fails the build.
export const getServiceDayIso = () => serviceDay;

export const getCurrentRegistrationCycle = fn(
  async (): Promise<RegistrationCycle> => ({
    cycle_id: 'cycle_2026',
    name: 'Synthetic 2026–2027',
    start_date: '2026-09-01',
    end_date: '2027-06-30',
    is_active: true,
  })
);

export const updateChildPhoto = fn(async (_childId: string, _photoUrl: string) => ({
  ok: true,
}));

export const logIncident = fn(async (input: Record<string, unknown>) => {
  const response = await fetch('/__storybook__/incidents/log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error('Synthetic incident log failure');
  return response.json();
});
