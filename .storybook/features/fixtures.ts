import type {
  Attendance,
  Child,
  EmergencyContact,
  Guardian,
  Household,
  Incident,
  Ministry,
  RegistrationCycle,
} from '../../src/lib/types';
import type { CheckInEvent } from '../../src/lib/check-in-events';
import { serviceDay } from '../fixtures';

export const featureScenarios = ['Populated', 'Loading', 'Empty', 'Error'] as const;
export type FeatureScenario = (typeof featureScenarios)[number];

export interface IncidentMinistryMembership {
  child_id: string;
  ministry_id: string;
}

export interface DoorFixtureData {
  children: Child[];
  attendance: Attendance[];
  guardians: Guardian[];
  households: Household[];
  emergencyContacts: EmergencyContact[];
  incidents: Incident[];
  events: CheckInEvent[];
}

export interface IncidentsFixtureData {
  incidents: Incident[];
  children: Child[];
  ministries: Ministry[];
  cycles: RegistrationCycle[];
  ministryEnrollments: IncidentMinistryMembership[];
  checkedInChildIds: string[];
}

const TS = '2026-12-06T09:00:00Z';

export const syntheticEvents: CheckInEvent[] = [
  { id: 'evt_sunday_school', name: 'Sunday School', archived: false },
  { id: 'evt_childrens_church', name: "Children's Church", archived: false },
  { id: 'evt_youth_choir', name: 'Youth Choir', archived: false },
];

export const syntheticHouseholds: Household[] = [
  {
    household_id: 'hh_synthetic_1',
    name: 'Synthetic Family',
    primary_email: 'guardian@example.test',
    primary_phone: '5550100199',
    created_at: TS,
    updated_at: TS,
  },
  {
    household_id: 'hh_synthetic_2',
    name: 'Sample Household',
    primary_email: 'parent@example.test',
    primary_phone: '5550100244',
    created_at: TS,
    updated_at: TS,
  },
];

export const syntheticGuardians: Guardian[] = [
  {
    guardian_id: 'g_synthetic_1',
    household_id: 'hh_synthetic_1',
    first_name: 'Jordan',
    last_name: 'Synthetic',
    mobile_phone: '5550100199',
    email: 'guardian@example.test',
    relationship: 'Mother',
    is_primary: true,
    created_at: TS,
    updated_at: TS,
  },
  {
    guardian_id: 'g_synthetic_2',
    household_id: 'hh_synthetic_2',
    first_name: 'Taylor',
    last_name: 'Sample',
    mobile_phone: '5550100244',
    email: 'parent@example.test',
    relationship: 'Father',
    is_primary: true,
    created_at: TS,
    updated_at: TS,
  },
];

export const syntheticEmergencyContacts: EmergencyContact[] = [
  {
    contact_id: 'ec_synthetic_1',
    household_id: 'hh_synthetic_1',
    first_name: 'Morgan',
    last_name: 'Synthetic',
    mobile_phone: '5550100188',
    relationship: 'Aunt',
  },
  {
    contact_id: 'ec_synthetic_2',
    household_id: 'hh_synthetic_2',
    first_name: 'Casey',
    last_name: 'Sample',
    mobile_phone: '5550100255',
    relationship: 'Grandparent',
  },
];

export const syntheticChildren: Child[] = [
  {
    child_id: 'child_synthetic_1',
    household_id: 'hh_synthetic_1',
    first_name: 'Example',
    last_name: 'Child',
    dob: '2018-04-12',
    grade: '3',
    allergies: 'Peanuts',
    medical_notes: 'Synthetic note: EpiPen in classroom kit.',
    is_active: true,
    created_at: TS,
    updated_at: TS,
  },
  {
    child_id: 'child_synthetic_2',
    household_id: 'hh_synthetic_1',
    first_name: 'Sample',
    last_name: 'Sibling',
    dob: '2020-09-03',
    grade: '1',
    allergies: 'None',
    is_active: true,
    created_at: TS,
    updated_at: TS,
  },
  {
    child_id: 'child_synthetic_3',
    household_id: 'hh_synthetic_2',
    first_name: 'Alex',
    last_name: 'Sample',
    dob: '2016-01-20',
    grade: '5',
    is_active: true,
    created_at: TS,
    updated_at: TS,
  },
];

export const syntheticAttendance: Attendance[] = [
  {
    attendance_id: 'att_synthetic_1',
    event_id: 'evt_sunday_school',
    child_id: 'child_synthetic_1',
    date: serviceDay,
    check_in_at: '2026-12-06T09:15:00Z',
    checked_in_by: 'storybook-admin',
  },
  {
    attendance_id: 'att_synthetic_3',
    event_id: 'evt_childrens_church',
    child_id: 'child_synthetic_3',
    date: serviceDay,
    check_in_at: '2026-12-06T09:20:00Z',
    checked_in_by: 'storybook-admin',
  },
];

export const syntheticMinistries: Ministry[] = [
  {
    ministry_id: 'min_sunday_school',
    name: 'Sunday School',
    code: 'sunday-school',
    enrollment_type: 'enrolled',
    data_profile: 'SafetyAware',
    is_active: true,
    created_at: TS,
    updated_at: TS,
  },
  {
    ministry_id: 'min_choir',
    name: 'Youth Choir',
    code: 'youth-choir',
    enrollment_type: 'enrolled',
    data_profile: 'Basic',
    is_active: true,
    created_at: TS,
    updated_at: TS,
  },
];

export const syntheticCycles: RegistrationCycle[] = [
  {
    cycle_id: 'cycle_2026',
    name: 'Synthetic 2026–2027',
    start_date: '2026-09-01',
    end_date: '2027-06-30',
    is_active: true,
  },
];

export const syntheticIncidents: Incident[] = [
  {
    incident_id: 'inc_synthetic_1',
    child_id: 'child_synthetic_1',
    child_name: 'Example Child',
    event_id: 'evt_sunday_school',
    description: 'Synthetic incident: minor scrape during hallway walk; band-aid applied.',
    severity: 'low',
    leader_id: 'storybook-admin',
    timestamp: '2026-12-06T10:15:00',
    admin_acknowledged_at: null,
  },
  {
    incident_id: 'inc_synthetic_2',
    child_id: 'child_synthetic_3',
    child_name: 'Alex Sample',
    event_id: 'evt_childrens_church',
    description: 'Synthetic incident: felt dizzy during choir rehearsal; rested with water.',
    severity: 'medium',
    leader_id: 'storybook-admin',
    timestamp: '2026-12-06T11:05:00',
    admin_acknowledged_at: '2026-12-06T11:20:00Z',
  },
];

export const populatedDoorData: DoorFixtureData = {
  children: syntheticChildren,
  attendance: syntheticAttendance,
  guardians: syntheticGuardians,
  households: syntheticHouseholds,
  emergencyContacts: syntheticEmergencyContacts,
  incidents: [syntheticIncidents[0]],
  events: syntheticEvents,
};

export const emptyDoorData: DoorFixtureData = {
  children: [],
  attendance: [],
  guardians: [],
  households: [],
  emergencyContacts: [],
  incidents: [],
  events: syntheticEvents,
};

export const populatedIncidentsData: IncidentsFixtureData = {
  incidents: syntheticIncidents,
  children: syntheticChildren,
  ministries: syntheticMinistries,
  cycles: syntheticCycles,
  ministryEnrollments: [
    { child_id: 'child_synthetic_1', ministry_id: 'min_sunday_school' },
    { child_id: 'child_synthetic_3', ministry_id: 'min_choir' },
  ],
  checkedInChildIds: ['child_synthetic_1', 'child_synthetic_3'],
};

export const emptyIncidentsData: IncidentsFixtureData = {
  incidents: [],
  children: syntheticChildren,
  ministries: syntheticMinistries,
  cycles: syntheticCycles,
  ministryEnrollments: [],
  checkedInChildIds: ['child_synthetic_1'],
};
