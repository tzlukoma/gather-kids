import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { ChildIdCard } from './child-id-card';
import type { EnrichedChild } from './check-in-view';

const syntheticChild: EnrichedChild = {
  child_id: 'child_synthetic_1',
  household_id: 'hh_synthetic_1',
  first_name: 'Jordan',
  last_name: 'Synthetic',
  dob: '2018-04-12',
  grade: '3',
  allergies: 'Peanuts',
  is_active: true,
  created_at: '2026-09-01T12:00:00Z',
  updated_at: '2026-09-01T12:00:00Z',
  age: 8,
  activeAttendance: null,
  guardians: [
    {
      guardian_id: 'guard_synthetic_1',
      household_id: 'hh_synthetic_1',
      first_name: 'Taylor',
      last_name: 'Synthetic',
      mobile_phone: '555-010-1234',
      email: 'guardian.synthetic@example.invalid',
      relationship: 'Parent',
      is_primary: true,
      created_at: '2026-09-01T12:00:00Z',
      updated_at: '2026-09-01T12:00:00Z',
    },
  ],
  household: {
    household_id: 'hh_synthetic_1',
    name: 'Synthetic Household',
    address_line1: '100 Example Ave',
    city: 'Sampletown',
    state: 'OH',
    zip: '43001',
    created_at: '2026-09-01T12:00:00Z',
    updated_at: '2026-09-01T12:00:00Z',
  },
  emergencyContact: null,
  incidents: [],
};

const meta: Meta<typeof ChildIdCard> = {
  title: 'Components/Domain/Child ID Card',
  component: ChildIdCard,
  tags: ['autodocs'],
  args: {
    child: syntheticChild,
    onUpdatePhoto: fn(),
    onViewPhoto: fn(),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithScriptureProgress: Story = {
  args: {
    bibleBeeStats: {
      requiredScriptures: 10,
      completedScriptures: 6,
      percentDone: 60,
      bonus: 0,
      division: { name: 'Junior', min_grade: 3, max_grade: 6 },
      essayAssigned: false,
    },
  },
};

export const WithEssaySummary: Story = {
  args: {
    bibleBeeStats: null,
    essaySummary: {
      count: 1,
      submitted: 0,
      pending: 1,
    },
  },
};

export const ComputingStats: Story = {
  args: {
    isComputingStats: true,
  },
};
