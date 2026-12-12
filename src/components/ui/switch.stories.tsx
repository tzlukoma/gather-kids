import { useId } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Switch } from './switch';
import { Label } from './label';

const meta: Meta<typeof Switch> = {
  title: 'Components/Forms/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: { onCheckedChange: fn() },
  render: function SwitchStory(args) {
    const id = useId();
    return (
      <div className="flex items-center space-x-3">
        <Switch {...args} id={id} />
        <Label htmlFor={id}>Active registration cycle</Label>
      </div>
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = { args: { defaultChecked: false } };
export const On: Story = { args: { defaultChecked: true } };
export const Disabled: Story = { args: { defaultChecked: true, disabled: true } };
