import type {
  BrandingSettings,
  LeaderProfile,
  Ministry,
  MinistryLeaderMembership,
} from '../../src/lib/types';
import type { HouseholdListItem } from '../mocks/dal';
import {
  syntheticChildren,
  syntheticHouseholds,
  syntheticMinistries,
} from './fixtures';

const TS = '2026-09-01T12:00:00Z';

export const syntheticHouseholdList: HouseholdListItem[] = [
  {
    ...syntheticHouseholds[0],
    children: [
      {
        ...syntheticChildren[0],
        enrollments: [
          {
            enrollment_id: 'menr_1',
            child_id: 'child_synthetic_1',
            cycle_id: 'cycle_2026',
            ministry_id: 'min_sunday_school',
            status: 'enrolled',
            ministryName: 'Sunday School',
          },
          {
            enrollment_id: 'menr_2',
            child_id: 'child_synthetic_1',
            cycle_id: 'cycle_2026',
            ministry_id: 'min_bible_bee',
            status: 'enrolled',
            ministryName: 'Bible Bee',
          },
        ],
      },
      {
        ...syntheticChildren[1],
        enrollments: [
          {
            enrollment_id: 'menr_3',
            child_id: 'child_synthetic_2',
            cycle_id: 'cycle_2026',
            ministry_id: 'min_sunday_school',
            status: 'enrolled',
            ministryName: 'Sunday School',
          },
        ],
      },
    ],
    original_registration_submitted_at: '2025-09-04T15:30:00Z',
    latest_registration_submitted_at: '2026-09-02T14:20:00Z',
  },
  {
    ...syntheticHouseholds[1],
    children: [
      {
        ...syntheticChildren[2],
        enrollments: [
          {
            enrollment_id: 'menr_4',
            child_id: 'child_synthetic_3',
            cycle_id: 'cycle_2026',
            ministry_id: 'min_sunday_school',
            status: 'enrolled',
            ministryName: 'Sunday School',
          },
        ],
      },
    ],
    original_registration_submitted_at: '2026-09-05T18:00:00Z',
    latest_registration_submitted_at: '2026-09-05T18:00:00Z',
  },
];

export const syntheticLeaders: LeaderProfile[] = [
  {
    leader_id: 'leader_synthetic_1',
    first_name: 'Avery',
    last_name: 'Synthetic',
    email: 'avery.leader@example.invalid',
    phone: '555-010-2001',
    notes: 'Leads Sunday School elementary room.',
    background_check_complete: true,
    is_active: true,
    created_at: TS,
    updated_at: TS,
  },
  {
    leader_id: 'leader_synthetic_2',
    first_name: 'Devon',
    last_name: 'Sample',
    email: 'devon.leader@example.invalid',
    phone: '555-010-2002',
    notes: 'Bible Bee volunteer coordinator.',
    background_check_complete: false,
    is_active: true,
    created_at: TS,
    updated_at: TS,
  },
];

export interface SyntheticLeaderDetail {
  profile: LeaderProfile;
  memberships: Array<MinistryLeaderMembership & { ministry?: Ministry }>;
  allMinistries: Ministry[];
}

export const syntheticLeaderDetail: SyntheticLeaderDetail = {
  profile: syntheticLeaders[0],
  memberships: [
    {
      membership_id: 'mlm_1',
      ministry_id: 'min_sunday_school',
      leader_id: 'leader_synthetic_1',
      role_type: 'PRIMARY',
      is_active: true,
      created_at: TS,
      updated_at: TS,
      ministry: syntheticMinistries[0],
    },
    {
      membership_id: 'mlm_2',
      ministry_id: 'min_bible_bee',
      leader_id: 'leader_synthetic_1',
      role_type: 'VOLUNTEER',
      is_active: true,
      created_at: TS,
      updated_at: TS,
      ministry: syntheticMinistries[1],
    },
  ],
  allMinistries: syntheticMinistries,
};

export interface SyntheticAuthUser {
  id: string;
  email: string;
  role: string;
  name: string;
  email_confirmed: boolean;
  last_sign_in: string | null;
  created_at: string;
  user_metadata: Record<string, unknown>;
}

export const syntheticAuthUsers: SyntheticAuthUser[] = [
  {
    id: 'user_admin_1',
    email: 'storybook-admin@example.invalid',
    role: 'ADMIN',
    name: 'Storybook Admin',
    email_confirmed: true,
    last_sign_in: '2026-12-06T14:00:00Z',
    created_at: TS,
    user_metadata: { role: 'ADMIN' },
  },
  {
    id: 'user_leader_1',
    email: 'avery.leader@example.invalid',
    role: 'MINISTRY_LEADER',
    name: 'Avery Synthetic',
    email_confirmed: true,
    last_sign_in: '2026-12-05T19:30:00Z',
    created_at: TS,
    user_metadata: { role: 'MINISTRY_LEADER' },
  },
  {
    id: 'user_guardian_1',
    email: 'guardian.synthetic@example.invalid',
    role: 'GUARDIAN',
    name: 'Taylor Synthetic',
    email_confirmed: false,
    last_sign_in: null,
    created_at: TS,
    user_metadata: { role: 'GUARDIAN' },
  },
];

export const syntheticBrandingSettings: BrandingSettings = {
  setting_id: 'default',
  org_id: 'default',
  app_name: 'gatherKids',
  description:
    "The simple, secure, and smart way to manage your children's ministry. Streamline check-ins, track attendance, and keep your community connected.",
  logo_url: undefined,
  use_logo_only: false,
  youtube_url: 'https://youtube.com/@example',
  instagram_url: 'https://instagram.com/example',
  created_at: TS,
  updated_at: TS,
};

export const syntheticBibleBeeProgressRows = [
  {
    childId: 'child_synthetic_1',
    childName: 'Example Child',
    grade: '3',
    gradeGroup: 'Junior',
    divisionName: 'Junior',
    bibleBeeCycleId: 'bb_cycle_2026',
    scriptsAssigned: 4,
    scriptsCompleted: 2,
    requiredScriptures: 4,
    completedScriptures: 2,
    percentDone: 50,
    status: 'In-Progress',
    essayAssigned: false,
    essaySubmitted: false,
    householdId: 'hh_synthetic_1',
    guardianName: 'Jordan Synthetic',
    guardianEmail: 'guardian@example.test',
    guardianPhone: '5550100199',
  },
  {
    childId: 'child_synthetic_3',
    childName: 'Alex Sample',
    grade: '5',
    gradeGroup: 'Junior',
    divisionName: 'Junior',
    bibleBeeCycleId: 'bb_cycle_2026',
    scriptsAssigned: 4,
    scriptsCompleted: 4,
    requiredScriptures: 4,
    completedScriptures: 4,
    percentDone: 100,
    status: 'Complete',
    essayAssigned: false,
    essaySubmitted: false,
    householdId: 'hh_synthetic_2',
    guardianName: 'Taylor Sample',
    guardianEmail: 'parent@example.test',
    guardianPhone: '5550100244',
  },
];
