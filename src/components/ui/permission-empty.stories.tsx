import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PermissionEmpty } from './permission-empty';

const meta: Meta<typeof PermissionEmpty> = {
  title: 'Components/Feedback/Permission Empty',
  component: PermissionEmpty,
  tags: ['autodocs'],
  argTypes: {
    reason: { control: 'select', options: ['empty', 'restricted'] },
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const EmptyList: Story = {
  args: {
    reason: 'empty',
    title: 'No registrations yet',
    description: 'Households registered for the active cycle will appear here.',
  },
};

export const RestrictedScope: Story = {
  args: {
    reason: 'restricted',
    title: 'No ministry assigned',
    description: 'Your account is not currently scoped to any ministry roster.',
    remedy: 'Ask a ministry administrator to assign you to a ministry.',
  },
};
