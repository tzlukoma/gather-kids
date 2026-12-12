import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AlertCircle, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './alert';

const meta: Meta<typeof Alert> = {
  title: 'Components/Feedback/Alert',
  component: Alert,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['default', 'destructive'] },
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Alert {...args} className="max-w-lg">
      <Info className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>Active registration cycle</AlertTitle>
      <AlertDescription>
        Rosters and check-in lists are scoped to the Synthetic 2026–2027 cycle.
      </AlertDescription>
    </Alert>
  ),
};

export const Destructive: Story = {
  args: { variant: 'destructive' },
  render: (args) => (
    <Alert {...args} className="max-w-lg">
      <AlertCircle className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>Unable to save attendance</AlertTitle>
      <AlertDescription>
        Check your network connection and retry before releasing the child.
      </AlertDescription>
    </Alert>
  ),
};
