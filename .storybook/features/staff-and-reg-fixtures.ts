import type {
  Division,
  EssayPrompt,
  Ministry,
  MinistryGroup,
  RegistrationCycle,
  Scripture,
} from '../../src/lib/types';
import type { CheckInEvent } from '../../src/lib/check-in-events';
import { syntheticEvents, syntheticMinistries } from './fixtures';

const TS = '2026-09-01T12:00:00Z';

export const syntheticRegistrationCycles: RegistrationCycle[] = [
  {
    cycle_id: 'cycle_2026',
    name: 'Synthetic 2026–2027',
    start_date: '2026-09-01',
    end_date: '2027-06-30',
    is_active: true,
    description: 'Active synthetic ministry year.',
  },
  {
    cycle_id: 'cycle_2025',
    name: 'Synthetic 2025–2026',
    start_date: '2025-09-01',
    end_date: '2026-06-30',
    is_active: false,
    description: 'Prior synthetic ministry year.',
  },
];

export const syntheticMinistryGroups: MinistryGroup[] = [
  {
    id: 'grp_choirs',
    code: 'choirs',
    name: 'Youth Choirs',
    description: 'Age-based synthetic music ministries.',
    custom_consent_text: 'I consent to my child participating in synthetic choir rehearsals.',
    custom_consent_required: true,
    created_at: TS,
    updated_at: TS,
  },
  {
    id: 'grp_core',
    code: 'core',
    name: 'Core Ministries',
    description: 'Weekly Sunday ministries.',
    created_at: TS,
    updated_at: TS,
  },
];

export const syntheticStaffEvents: CheckInEvent[] = [
  ...syntheticEvents,
  { id: 'evt_vbs_archived', name: 'Summer VBS 2025', archived: true },
];

export interface EventsFixtureData {
  events: CheckInEvent[];
  usage: Record<string, { attendanceCount: number; onSiteCount: number }>;
}

export const populatedEventsData: EventsFixtureData = {
  events: syntheticStaffEvents,
  usage: {
    evt_sunday_school: { attendanceCount: 42, onSiteCount: 2 },
    evt_childrens_church: { attendanceCount: 28, onSiteCount: 0 },
    evt_youth_choir: { attendanceCount: 0, onSiteCount: 0 },
    evt_vbs_archived: { attendanceCount: 15, onSiteCount: 0 },
  },
};

export const emptyEventsData: EventsFixtureData = {
  events: [],
  usage: {},
};

export interface MinistriesFixtureData {
  ministries: Ministry[];
  groups: MinistryGroup[];
  cycles: RegistrationCycle[];
}

export const populatedMinistriesData: MinistriesFixtureData = {
  ministries: syntheticMinistries,
  groups: syntheticMinistryGroups,
  cycles: syntheticRegistrationCycles,
};

export const emptyMinistriesData: MinistriesFixtureData = {
  ministries: [],
  groups: [],
  cycles: syntheticRegistrationCycles,
};

export const syntheticDivisions: Division[] = [
  {
    id: 'div_primary',
    bible_bee_cycle_id: 'bb_cycle_2026',
    name: 'Primary',
    description: 'Grades K–2 synthetic scripture track.',
    minimum_required: 10,
    min_grade: 0,
    max_grade: 2,
    requires_essay: false,
    created_at: TS,
    updated_at: TS,
  },
  {
    id: 'div_junior',
    bible_bee_cycle_id: 'bb_cycle_2026',
    name: 'Junior',
    description: 'Grades 3–6 synthetic scripture track.',
    minimum_required: 20,
    min_grade: 3,
    max_grade: 6,
    requires_essay: false,
    created_at: TS,
    updated_at: TS,
  },
  {
    id: 'div_senior',
    bible_bee_cycle_id: 'bb_cycle_2026',
    name: 'Senior',
    description: 'Grades 7–12 synthetic essay track.',
    minimum_required: 0,
    min_grade: 7,
    max_grade: 12,
    requires_essay: true,
    created_at: TS,
    updated_at: TS,
  },
];

export const syntheticAdminScriptures: Scripture[] = [
  {
    id: 'scr_1',
    bible_bee_cycle_id: 'bb_cycle_2026',
    reference: 'Proverbs 3:5',
    text: 'Trust in the Lord with all your heart and lean not on your own understanding.',
    translation: 'NIV',
    scripture_order: 1,
    counts_for: 1,
    texts: {
      NIV: 'Trust in the Lord with all your heart and lean not on your own understanding.',
      ESV: 'Trust in the LORD with all your heart, and do not lean on your own understanding.',
    },
    created_at: TS,
    updated_at: TS,
  },
  {
    id: 'scr_2',
    bible_bee_cycle_id: 'bb_cycle_2026',
    reference: 'Psalm 119:105',
    text: 'Your word is a lamp for my feet, a light on my path.',
    translation: 'NIV',
    scripture_order: 2,
    counts_for: 1,
    texts: {
      NIV: 'Your word is a lamp for my feet, a light on my path.',
      ESV: 'Your word is a lamp to my feet and a light to my path.',
    },
    created_at: TS,
    updated_at: TS,
  },
];

export const syntheticAdminEssayPrompts: EssayPrompt[] = [
  {
    id: 'ep_1',
    bible_bee_cycle_id: 'bb_cycle_2026',
    division_id: 'div_senior',
    division_name: 'Senior',
    title: 'Faith in Everyday Leadership',
    prompt: '<p>Write a short synthetic reflection on everyday wisdom and kindness.</p>',
    instructions: '<p>300–500 words with synthetic scripture references.</p>',
    due_date: '2026-12-20',
    created_at: TS,
    updated_at: TS,
  },
];
