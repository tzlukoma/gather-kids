import { useId, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { PhoneInput } from './phone-input';
import { Label } from './label';

const meta: Meta<typeof PhoneInput> = {
  title: 'Components/Forms/Phone Input',
  component: PhoneInput,
  tags: ['autodocs'],
  args: { placeholder: '(555) 010-0199', onChange: fn() },
  render: function PhoneInputStory(args) {
    const id = useId();
    const [digits, setDigits] = useState(args.value ?? '');
    return (
      <div className="max-w-sm space-y-2">
        <Label htmlFor={id}>Guardian mobile phone</Label>
        <PhoneInput
          {...args}
          id={id}
          value={digits}
          onChange={(next) => {
            setDigits(next);
            args.onChange?.(next);
          }}
        />
      </div>
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { args: { value: '' } };
export const Formatted: Story = { args: { value: '5550100199' } };
export const Disabled: Story = { args: { value: '5550100199', disabled: true } };
