import type {
  Attendance,
  BibleBeeCycle,
  Child,
  Enrollment,
  MinistryEnrollment,
} from '../../src/lib/types';
import type { HouseholdProfileData } from '../mocks/dal';
import {
  syntheticAttendance,
  syntheticChildren,
  syntheticEmergencyContacts,
  syntheticGuardians,
  syntheticHouseholds,
} from './fixtures';

export type BibleBeeScenario = 'Populated' | 'EssayDivision' | 'Loading' | 'Empty';

const TS = '2026-12-06T09:00:00Z';

const bibleBeeMinistryEnrollment: MinistryEnrollment = {
  enrollment_id: 'menr_bb_1',
  child_id: 'child_synthetic_1',
  cycle_id: 'cycle_2026',
  ministry_id: 'min_bible_bee',
  status: 'enrolled',
  ministryName: 'Bible Bee',
};

const sundaySchoolEnrollment: MinistryEnrollment = {
  enrollment_id: 'menr_ss_1',
  child_id: 'child_synthetic_1',
  cycle_id: 'cycle_2026',
  ministry_id: 'min_sunday_school',
  status: 'enrolled',
  ministryName: 'Sunday School',
};

const siblingEnrollment: MinistryEnrollment = {
  enrollment_id: 'menr_ss_2',
  child_id: 'child_synthetic_2',
  cycle_id: 'cycle_2026',
  ministry_id: 'min_sunday_school',
  status: 'enrolled',
  ministryName: 'Sunday School',
};

export const populatedGuardianProfile: HouseholdProfileData = {
  household: syntheticHouseholds[0],
  guardians: [syntheticGuardians[0]],
  emergencyContact: syntheticEmergencyContacts[0],
  children: [
    {
      ...syntheticChildren[0],
      age: 8,
      incidents: [],
      guardians: [syntheticGuardians[0]],
      household: syntheticHouseholds[0],
      emergencyContact: syntheticEmergencyContacts[0],
      activeAttendance: syntheticAttendance[0],
      enrollments: [sundaySchoolEnrollment, bibleBeeMinistryEnrollment],
      enrollmentsByCycle: {
        cycle_2026: [sundaySchoolEnrollment, bibleBeeMinistryEnrollment],
      },
    },
    {
      ...syntheticChildren[1],
      age: 6,
      incidents: [],
      guardians: [syntheticGuardians[0]],
      household: syntheticHouseholds[0],
      emergencyContact: syntheticEmergencyContacts[0],
      activeAttendance: null,
      enrollments: [siblingEnrollment],
      enrollmentsByCycle: {
        cycle_2026: [siblingEnrollment],
      },
    },
  ],
  registrations: [],
  cycleNames: { cycle_2026: 'Synthetic 2026–2027' },
  cycleStartDates: { cycle_2026: '2026-09-01' },
  activeCycleId: 'cycle_2026',
};

export const emptyGuardianProfile: HouseholdProfileData = {
  household: syntheticHouseholds[0],
  guardians: [syntheticGuardians[0]],
  emergencyContact: null,
  children: [],
  registrations: [],
  cycleNames: { cycle_2026: 'Synthetic 2026–2027' },
  cycleStartDates: { cycle_2026: '2026-09-01' },
  activeCycleId: 'cycle_2026',
};

export interface GuardianFixtureData {
  profile: HouseholdProfileData;
  attendance: Attendance[];
}

export const populatedGuardianData: GuardianFixtureData = {
  profile: populatedGuardianProfile,
  attendance: [syntheticAttendance[0]],
};

export const emptyGuardianData: GuardianFixtureData = {
  profile: emptyGuardianProfile,
  attendance: [],
};

export const syntheticBibleBeeCycles: BibleBeeCycle[] = [
  {
    id: 'bb_cycle_2026',
    cycle_id: 'cycle_2026',
    name: 'Synthetic Bible Bee 2026',
    description: 'Annual synthetic scripture memorization & essay cycle.',
    is_active: true,
    created_at: TS,
    updated_at: TS,
  },
];

export const syntheticBibleBeeEnrollments: Enrollment[] = [
  {
    id: 'bbenr_1',
    bible_bee_cycle_id: 'bb_cycle_2026',
    child_id: 'child_synthetic_1',
    division_id: 'div_junior',
    auto_enrolled: true,
    enrolled_at: TS,
    created_at: TS,
    updated_at: TS,
  },
];

export interface SyntheticScriptureAssignment {
  id: string;
  childId: string;
  scriptureId: string;
  bible_bee_cycle_id: string;
  status: 'completed' | 'not_started';
  counts_for: number;
  verseText: string;
  displayTranslation: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  scripture: {
    id: string;
    bible_bee_cycle_id: string;
    reference: string;
    scripture_order: number;
    counts_for: number;
    texts: Record<string, string>;
    text: string;
    translation: string;
  };
}

export interface SyntheticEssayAssignment {
  id: string;
  childId: string;
  bible_bee_cycle_id: string;
  essay_prompt_id: string;
  status: 'assigned' | 'submitted';
  submitted_at?: string;
  created_at: string;
  updated_at: string;
  essayPrompt: {
    id: string;
    bible_bee_cycle_id: string;
    division_id: string;
    title: string;
    prompt: string;
    instructions: string;
    due_date: string;
  };
}

export interface BibleBeeFixtureData {
  child: Child;
  cycles: BibleBeeCycle[];
  enrollments: Enrollment[];
  scriptures: SyntheticScriptureAssignment[];
  essays: SyntheticEssayAssignment[];
  divisionName: string;
  requiredScriptures: number;
}

export const syntheticScriptureAssignments: SyntheticScriptureAssignment[] = [
  {
    id: 'ss_1',
    childId: 'child_synthetic_1',
    scriptureId: 'scr_1',
    bible_bee_cycle_id: 'bb_cycle_2026',
    status: 'completed',
    counts_for: 1,
    verseText: 'Trust in the Lord with all your heart and lean not on your own understanding.',
    displayTranslation: 'NIV',
    completedAt: '2026-12-01T15:00:00Z',
    createdAt: TS,
    updatedAt: TS,
    scripture: {
      id: 'scr_1',
      bible_bee_cycle_id: 'bb_cycle_2026',
      reference: 'Proverbs 3:5',
      scripture_order: 1,
      counts_for: 1,
      translation: 'NIV',
      text: 'Trust in the Lord with all your heart and lean not on your own understanding.',
      texts: {
        NIV: 'Trust in the Lord with all your heart and lean not on your own understanding.',
        KJV: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.',
        ESV: 'Trust in the LORD with all your heart, and do not lean on your own understanding.',
      },
    },
  },
  {
    id: 'ss_2',
    childId: 'child_synthetic_1',
    scriptureId: 'scr_2',
    bible_bee_cycle_id: 'bb_cycle_2026',
    status: 'not_started',
    counts_for: 1,
    verseText: 'Your word is a lamp for my feet, a light on my path.',
    displayTranslation: 'NIV',
    createdAt: TS,
    updatedAt: TS,
    scripture: {
      id: 'scr_2',
      bible_bee_cycle_id: 'bb_cycle_2026',
      reference: 'Psalm 119:105',
      scripture_order: 2,
      counts_for: 1,
      translation: 'NIV',
      text: 'Your word is a lamp for my feet, a light on my path.',
      texts: {
        NIV: 'Your word is a lamp for my feet, a light on my path.',
        KJV: 'Thy word is a lamp unto my feet, and a light unto my path.',
        ESV: 'Your word is a lamp to my feet and a light to my path.',
      },
    },
  },
  {
    id: 'ss_3',
    childId: 'child_synthetic_1',
    scriptureId: 'scr_3',
    bible_bee_cycle_id: 'bb_cycle_2026',
    status: 'not_started',
    counts_for: 2,
    verseText: 'I can do all this through him who gives me strength.',
    displayTranslation: 'NIV',
    createdAt: TS,
    updatedAt: TS,
    scripture: {
      id: 'scr_3',
      bible_bee_cycle_id: 'bb_cycle_2026',
      reference: 'Philippians 4:13',
      scripture_order: 3,
      counts_for: 2,
      translation: 'NIV',
      text: 'I can do all this through him who gives me strength.',
      texts: {
        NIV: 'I can do all this through him who gives me strength.',
        KJV: 'I can do all things through Christ which strengtheneth me.',
        ESV: 'I can do all things through him who strengthens me.',
      },
    },
  },
];

export const syntheticEssayAssignment: SyntheticEssayAssignment = {
  id: 'se_1',
  childId: 'child_synthetic_1',
  bible_bee_cycle_id: 'bb_cycle_2026',
  essay_prompt_id: 'ep_1',
  status: 'assigned',
  created_at: TS,
  updated_at: TS,
  essayPrompt: {
    id: 'ep_1',
    bible_bee_cycle_id: 'bb_cycle_2026',
    division_id: 'div_senior',
    title: 'Faith in Everyday Leadership',
    prompt:
      '<p>Write a short reflection describing how wisdom and kindness guide everyday choices at school and home.</p>',
    instructions:
      '<p>Submit a 300–500 word reflection using synthetic example citations before the deadline.</p>',
    due_date: '2026-12-20',
  },
};

export const populatedBibleBeeData: BibleBeeFixtureData = {
  child: syntheticChildren[0],
  cycles: syntheticBibleBeeCycles,
  enrollments: syntheticBibleBeeEnrollments,
  scriptures: syntheticScriptureAssignments,
  essays: [],
  divisionName: 'Junior',
  requiredScriptures: 4,
};

export const essayDivisionBibleBeeData: BibleBeeFixtureData = {
  child: syntheticChildren[0],
  cycles: syntheticBibleBeeCycles,
  enrollments: syntheticBibleBeeEnrollments,
  scriptures: [],
  essays: [syntheticEssayAssignment],
  divisionName: 'Senior',
  requiredScriptures: 0,
};

export const emptyBibleBeeData: BibleBeeFixtureData = {
  child: syntheticChildren[0],
  cycles: syntheticBibleBeeCycles,
  enrollments: [],
  scriptures: [],
  essays: [],
  divisionName: 'Junior',
  requiredScriptures: 0,
};
