import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DefaultLoadingSpinner } from './spinner';

const meta: Meta<typeof DefaultLoadingSpinner> = {
  title: 'Components/Feedback/Spinner',
  component: DefaultLoadingSpinner,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
