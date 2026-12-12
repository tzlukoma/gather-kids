import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NoCheckInEventsNotice } from './no-check-in-events-notice';

const meta: Meta<typeof NoCheckInEventsNotice> = {
  title: 'Components/Notices/No Check-In Events Notice',
  component: NoCheckInEventsNotice,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
