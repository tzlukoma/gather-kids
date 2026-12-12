import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DraftStatusIndicator } from './draft-status-indicator';

// Preview freezes clock at 2026-12-06T16:00:00Z via MockDate
const FIVE_MINUTES_BEFORE_FIXED_NOW = new Date('2026-12-06T15:55:00Z');

const meta: Meta<typeof DraftStatusIndicator> = {
  title: 'Components/Forms/Draft Status Indicator',
  component: DraftStatusIndicator,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Saving: Story = {
  args: { isSaving: true, lastSaved: null, error: null },
};

export const SavedRecently: Story = {
  args: { isSaving: false, lastSaved: FIVE_MINUTES_BEFORE_FIXED_NOW, error: null },
};

export const Error: Story = {
  args: { isSaving: false, lastSaved: null, error: 'Network unavailable' },
};
