import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import ScriptureCard from './scripture-card';

const baseAssignment = {
  id: 'ss_synthetic_1',
  childId: 'child_synthetic_1',
  scriptureId: 'scr_1',
  status: 'not_started',
  counts_for: 1,
  verseText: 'Trust in the Lord with all your heart and lean not on your own understanding.',
  scripture: {
    id: 'scr_1',
    reference: 'Proverbs 3:5',
    scripture_order: 1,
    counts_for: 1,
    text: 'Trust in the Lord with all your heart and lean not on your own understanding.',
    texts: {
      NIV: 'Trust in the Lord with all your heart and lean not on your own understanding.',
      KJV: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.',
      ESV: 'Trust in the LORD with all your heart, and do not lean on your own understanding.',
    },
  },
};

const meta: Meta<typeof ScriptureCard> = {
  title: 'Components/Domain/Scripture Card',
  component: ScriptureCard,
  tags: ['autodocs'],
  args: {
    assignment: baseAssignment,
    index: 0,
    onToggleAction: fn(),
    readOnly: false,
    displayVersion: 'NIV',
  },
  argTypes: {
    displayVersion: {
      control: 'select',
      options: ['NIV', 'KJV', 'ESV'],
    },
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {};

export const Completed: Story = {
  args: {
    assignment: {
      ...baseAssignment,
      status: 'completed',
      completedAt: '2026-12-01T15:00:00Z',
    },
  },
};

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    displayVersion: 'ESV',
  },
};
