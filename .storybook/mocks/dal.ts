import { fn } from 'storybook/test';
import type {
  BrandingSettings,
  Child,
  EmergencyContact,
  Guardian,
  Household,
  MinistryEnrollment,
  RegistrationCycle,
} from '../../src/lib/types';
import { serviceDay } from '../fixtures';
import {
  populatedDoorData,
  syntheticChildren,
  syntheticGuardians,
  syntheticMinistries,
} from '../features/fixtures';
import {
  populatedGuardianProfile,
  syntheticBibleBeeCycles,
} from '../features/guardian-biblebee-fixtures';
import { syntheticBibleBeeProgressRows } from '../features/remaining-legacy-fixtures';
import {
  syntheticAdminEssayPrompts,
  syntheticAdminScriptures,
  syntheticDivisions,
  syntheticMinistryGroups,
  syntheticRegistrationCycles,
} from '../features/staff-and-reg-fixtures';

export interface HouseholdListItem extends Household {
  children: (Child & { enrollments: MinistryEnrollment[] })[];
  original_registration_submitted_at: string | null;
  latest_registration_submitted_at: string | null;
}

export interface HouseholdProfileData {
  household: Household | null;
  guardians: Guardian[];
  emergencyContact: EmergencyContact | null;
  children: (Child & {
    enrollments?: MinistryEnrollment[];
    enrollmentsByCycle: Record<string, MinistryEnrollment[]>;
    age?: number;
    incidents?: unknown[];
    guardians?: Guardian[];
    household?: Household | null;
    emergencyContact?: EmergencyContact | null;
    activeAttendance?: unknown;
  })[];
  registrations: unknown[];
  cycleNames?: Record<string, string>;
  cycleStartDates?: Record<string, string>;
  activeCycleId?: string | null;
}

const defaultBranding: Partial<BrandingSettings> = {
  app_name: 'gatherKids',
  description:
    "The simple, secure, and smart way to manage your children's ministry. Streamline check-ins, track attendance, and keep your community connected.",
  logo_url: undefined,
  use_logo_only: false,
  youtube_url: undefined,
  instagram_url: undefined,
};

// Only mock exports are available; importing another DAL function fails the build.
export const getServiceDayIso = () => serviceDay;

export const getBrandingSettings = fn(async () => defaultBranding);
export const getDefaultBrandingSettings = fn(async () => defaultBranding);
export const resolveGuardianPostLoginRoute = fn(async () => '/household');

export const getCurrentRegistrationCycle = fn(
  async (): Promise<RegistrationCycle> => syntheticRegistrationCycles[0]
);
export const getRegistrationCycles = fn(async () => syntheticRegistrationCycles);
export const listRegistrationCycles = fn(async () => syntheticRegistrationCycles);
export const createRegistrationCycle = fn(async (data: Record<string, unknown>) => ({
  cycle_id: 'cycle_new',
  ...data,
}));
export const updateRegistrationCycle = fn(async (_id: string, data: Record<string, unknown>) => ({
  ...syntheticRegistrationCycles[0],
  ...data,
}));

export const getMinistries = fn(async () => syntheticMinistries);
export const getMinistryGroups = fn(async () => syntheticMinistryGroups);
export const getMinistriesByGroupCode = fn(async (_code: string) =>
  syntheticMinistries.filter((m) => m.code === 'choir')
);
export const getMinistriesInGroup = fn(async (_groupId: string) =>
  syntheticMinistries.slice(0, 2)
);
export const addMinistryToGroup = fn(async () => ({ ok: true }));
export const removeMinistryFromGroup = fn(async () => ({ ok: true }));
export const saveMinistryAccount = fn(async () => ({ ok: true }));

export const getHouseholdForUser = fn(async (_uidOrEmail?: string) => 'hh_synthetic_1');
export const needsRegistrationForActiveCycle = fn(async (_uid?: string) => false);
export const getBibleBeeMinistry = fn(async () =>
  syntheticMinistries.find((m) => m.code === 'bible-bee') ?? syntheticMinistries[1]
);
export const getBibleBeeProgressForCycle = fn(async (_cycleId?: string) =>
  syntheticBibleBeeProgressRows
);
export const getAllGuardians = fn(async () => syntheticGuardians);
export const migrateLeadersIfNeeded = fn(async () => false);
export const saveLeaderProfile = fn(async (profile: Record<string, unknown>) => ({
  leader_id: 'leader_synthetic_new',
  ...profile,
}));
export const exportAttendanceRollupCSV = fn(
  async () => 'Date,Event,Checked In\n2026-12-06,Sunday School,2'
);
export const exportEmergencySnapshotCSV = fn(
  async () => 'Child,Allergies,Emergency Contact\nExample Child,Peanuts,Morgan Synthetic'
);
export const getHouseholdProfile = fn(async (_householdId?: string) => populatedGuardianProfile);
export const loadHouseholdForRegistration = fn(async (_email?: string) => ({
  found: false,
  data: null,
  gradeHintsByChildId: {},
  existingChildIds: [],
}));
export const registerHouseholdCanonical = fn(async () => ({
  household_id: 'hh_synthetic_new',
  children: [],
}));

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

// Rosters DAL mocks
export const recordCheckIn = fn(async () => ({ ok: true }));
export const recordCheckOut = fn(async () => ({ ok: true }));
export const exportRosterCSV = fn(async () => 'Child,Grade,Status\nExample Child,3,Checked In');
export const getChildrenForLeader = fn(async () => syntheticChildren);
export const getMinistryEnrollmentsByCycle = fn(async () => [
  {
    enrollment_id: 'menr_1',
    child_id: 'child_synthetic_1',
    cycle_id: 'cycle_2026',
    ministry_id: 'min_sunday_school',
    status: 'enrolled',
  },
  {
    enrollment_id: 'menr_2',
    child_id: 'child_synthetic_2',
    cycle_id: 'cycle_2026',
    ministry_id: 'min_sunday_school',
    status: 'enrolled',
  },
  {
    enrollment_id: 'menr_3',
    child_id: 'child_synthetic_3',
    cycle_id: 'cycle_2026',
    ministry_id: 'min_bible_bee',
    status: 'enrolled',
  },
]);

// Bible Bee Manage DAL mocks
export const getBibleBeeCycles = fn(async () => syntheticBibleBeeCycles);
export const getCompetitionYears = fn(async () => []);
export const createBibleBeeCycle = fn(async (input: Record<string, unknown>) => ({
  id: 'bb_cycle_new',
  ...input,
}));
export const updateBibleBeeCycle = fn(async () => ({ ok: true }));
export const deleteBibleBeeCycle = fn(async () => ({ ok: true }));
export const createDivision = fn(async () => syntheticDivisions[0]);
export const updateDivision = fn(async () => syntheticDivisions[0]);
export const deleteDivision = fn(async () => ({ ok: true }));
export const recalculateMinimumBoundaries = fn(async () => ({ updated: 0 }));
export const getScripturesForBibleBeeCycle = fn(async () => syntheticAdminScriptures);
export const upsertScripture = fn(async () => syntheticAdminScriptures[0]);
export const deleteScripture = fn(async () => ({ ok: true }));
export const commitEnhancedCsvRowsToYear = fn(async () => ({ inserted: 0, updated: 0 }));
export const validateJsonTextUpload = fn(async () => ({ valid: true, errors: [], matches: [] }));
export const uploadJsonTexts = fn(async () => ({ updated: 0 }));
export const createEssayPrompt = fn(async () => syntheticAdminEssayPrompts[0]);
export const updateEssayPrompt = fn(async () => syntheticAdminEssayPrompts[0]);
export const deleteEssayPrompt = fn(async () => ({ ok: true }));
export const previewAutoEnrollment = fn(async () => ({ eligible: [], alreadyEnrolled: [] }));
export const commitAutoEnrollment = fn(async () => ({ enrolled: 0 }));
export const createEnrollmentOverride = fn(async () => ({ ok: true }));
export const updateEnrollmentOverride = fn(async () => ({ ok: true }));
export const deleteEnrollmentOverride = fn(async () => ({ ok: true }));
export const deleteEnrollmentOverrideByChild = fn(async () => ({ ok: true }));
export const applyEnrollmentOverride = fn(async () => ({ ok: true }));
export const removeEnrollmentOverrideEffect = fn(async () => ({ ok: true }));
export const getEnrollmentOverridesForYear = fn(async () => []);

export const dbAdapter = {
  getFormDraft: fn(async () => null),
  saveFormDraft: fn(async () => undefined),
  deleteFormDraft: fn(async () => undefined),
  listBibleBeeEnrollments: fn(async () => []),
  listChildren: fn(async () => populatedDoorData.children),
  listMinistries: fn(async () => syntheticMinistries),
  listRegistrationCycles: fn(async () => syntheticRegistrationCycles),
};
