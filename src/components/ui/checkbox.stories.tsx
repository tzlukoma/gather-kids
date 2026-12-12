import { useId } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Checkbox } from './checkbox';
import { Label } from './label';

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Forms/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { onCheckedChange: fn() },
  render: function CheckboxStory(args) {
    const id = useId();
    return (
      <div className="flex items-center space-x-2">
        <Checkbox {...args} id={id} />
        <Label htmlFor={id}>Authorized for self-checkout</Label>
      </div>
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = { args: { defaultChecked: false } };
export const Checked: Story = { args: { defaultChecked: true } };
export const Disabled: Story = { args: { defaultChecked: true, disabled: true } };
