import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Avatar, AvatarFallback } from './avatar';

const meta: Meta<typeof Avatar> = {
  title: 'Components/Layout/Avatar',
  component: Avatar,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof meta>;

export const FallbackInitials: Story = {
  render: () => (
    <Avatar className="h-12 w-12 rounded-lg">
      <AvatarFallback className="rounded-lg bg-muted text-sm font-semibold">
        EC
      </AvatarFallback>
    </Avatar>
  ),
};

export const MultipleSizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar className="h-8 w-8">
        <AvatarFallback className="text-xs font-semibold">EC</AvatarFallback>
      </Avatar>
      <Avatar className="h-12 w-12 rounded-lg">
        <AvatarFallback className="rounded-lg text-sm font-semibold">SS</AvatarFallback>
      </Avatar>
      <Avatar className="h-14 w-14 rounded-lg">
        <AvatarFallback className="rounded-lg text-base font-semibold">SF</AvatarFallback>
      </Avatar>
    </div>
  ),
};
