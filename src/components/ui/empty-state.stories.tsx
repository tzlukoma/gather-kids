import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Users } from 'lucide-react';
import { EmptyState } from './empty-state';
import { Button } from './button';

const meta: Meta<typeof EmptyState> = {
  title: 'Components/Feedback/Empty State',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    icon: Users,
    title: 'No children found.',
    description: 'No children are registered for the active cycle yet.',
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FilteredEmpty: Story = {
  args: {
    title: 'No children match your current filters.',
    description: 'Clear the search, grade, or status filters to see the full roster.',
    action: (
      <Button variant="outline" onClick={fn()}>
        Clear filters
      </Button>
    ),
  },
};
