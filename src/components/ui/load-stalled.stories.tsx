import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { LoadStalled } from './load-stalled';

const meta: Meta<typeof LoadStalled> = {
  title: 'Components/Feedback/Load Stalled',
  component: LoadStalled,
  tags: ['autodocs'],
  argTypes: {
    tone: { control: 'select', options: ['slow', 'error'] },
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const SlowLoad: Story = {
  args: {
    tone: 'slow',
    onRetry: fn(),
  },
};

export const ErrorWithRetry: Story = {
  args: {
    tone: 'error',
    title: 'Could not load roster',
    description: 'Something went wrong fetching the roster. Retry to try again.',
    onRetry: fn(),
  },
};
