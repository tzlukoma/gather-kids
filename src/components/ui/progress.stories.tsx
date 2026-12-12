import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Progress } from './progress';

const meta: Meta<typeof Progress> = {
  title: 'Components/Feedback/Progress',
  component: Progress,
  tags: ['autodocs'],
  args: { value: 60 },
  render: (args) => (
    <div className="max-w-md space-y-2">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Scripture memorization</span>
        <span>{args.value ?? 0}%</span>
      </div>
      <Progress {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { args: { value: 0 } };
export const InProgress: Story = { args: { value: 60 } };
export const Complete: Story = { args: { value: 100 } };
