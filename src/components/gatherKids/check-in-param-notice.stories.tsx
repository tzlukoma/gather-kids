import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { CheckInParamNotice } from './check-in-param-notice';

const meta: Meta<typeof CheckInParamNotice> = {
  title: 'Components/Notices/Check-In Param Notice',
  component: CheckInParamNotice,
  tags: ['autodocs'],
  args: { onDismiss: fn() },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const UnreadableFilter: Story = {
  args: {
    param: 'filter',
    raw: 'unknown-status',
    accepted: ['all', 'checkedIn', 'checkedOut'],
  },
};

export const UnreadableEvent: Story = {
  args: {
    param: 'event',
    raw: 'evt_missing',
    accepted: ['Sunday School', "Children's Church"],
  },
};
