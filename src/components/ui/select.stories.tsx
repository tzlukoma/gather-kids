import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select';
import { Label } from './label';

const meta: Meta<typeof Select> = {
  title: 'Components/Forms/Select',
  component: Select,
  tags: ['autodocs'],
  args: { onValueChange: fn() },
  render: (args) => (
    <div className="max-w-xs space-y-2">
      <Label>Grade level</Label>
      <Select {...args}>
        <SelectTrigger aria-label="Grade level">
          <SelectValue placeholder="Select a grade" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="K">Kindergarten</SelectItem>
          <SelectItem value="1">1st Grade</SelectItem>
          <SelectItem value="3">3rd Grade</SelectItem>
          <SelectItem value="5">5th Grade</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Preselected: Story = { args: { defaultValue: '3' } };
export const Disabled: Story = { args: { defaultValue: '3', disabled: true } };
