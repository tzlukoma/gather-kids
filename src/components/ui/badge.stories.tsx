import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AlertTriangle } from 'lucide-react';
import { Badge } from './badge';

const meta: Meta<typeof Badge> = {
  title: 'Components/Feedback/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: 'Checked in' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'outline', 'destructive'],
    },
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', children: 'Grade 3' } };
export const Outline: Story = { args: { variant: 'outline', children: 'Sunday School' } };
export const Destructive: Story = {
  args: { variant: 'destructive', children: 'Incident today' },
};
export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="default">Checked in</Badge>
      <Badge variant="secondary">Grade 3</Badge>
      <Badge variant="outline">Sunday School</Badge>
      <Badge variant="destructive">Incident today</Badge>
      <Badge variant="outline" className="border-destructive text-destructive gap-1">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        Peanuts
      </Badge>
    </div>
  ),
};
