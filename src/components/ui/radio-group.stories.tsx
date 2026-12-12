import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { RadioGroup, RadioGroupItem } from './radio-group';
import { Label } from './label';

const meta: Meta<typeof RadioGroup> = {
  title: 'Components/Forms/Radio Group',
  component: RadioGroup,
  tags: ['autodocs'],
  args: { defaultValue: 'sunday-school', onValueChange: fn() },
  render: (args) => (
    <RadioGroup {...args} className="max-w-sm space-y-2">
      <Label
        htmlFor="evt-sunday"
        className="flex items-center gap-3 rounded-md border p-3 cursor-pointer">
        <RadioGroupItem value="sunday-school" id="evt-sunday" />
        <span>Sunday School (9:30 AM)</span>
      </Label>
      <Label
        htmlFor="evt-worship"
        className="flex items-center gap-3 rounded-md border p-3 cursor-pointer">
        <RadioGroupItem value="childrens-church" id="evt-worship" />
        <span>Children&apos;s Church (11:00 AM)</span>
      </Label>
    </RadioGroup>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
