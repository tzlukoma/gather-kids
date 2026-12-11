import { useId } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';
import { Input } from './input';
import { Label } from './label';

const meta = {
  title: 'Components/Forms/Input', component: Input, tags: ['autodocs'],
  args: { placeholder: 'Enter a name', onChange: fn() },
  render: function InputStory(args) {
    const id = useId();
    return <div className="max-w-sm space-y-2">
      <Label htmlFor={id}>Display name</Label><Input {...args} id={id} aria-describedby={args['aria-invalid'] ? `${id}-error` : undefined} />
      {args['aria-invalid'] && <p id={`${id}-error`} className="text-body-14 text-destructive">Enter a display name.</p>}
    </div>;
  },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Display name' });
    await userEvent.type(input, 'Synthetic Example');
    await expect(input).toHaveValue('Synthetic Example');
  },
};
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Synthetic Example' } };
export const ValidationError: Story = { args: { 'aria-invalid': true } };
