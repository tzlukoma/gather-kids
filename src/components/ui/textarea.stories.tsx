import { useId } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Textarea } from './textarea';
import { Label } from './label';

const meta: Meta<typeof Textarea> = {
  title: 'Components/Forms/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  args: {
    placeholder: 'Describe allergies, medical notes, or pickup instructions…',
    onChange: fn(),
  },
  render: function TextareaStory(args) {
    const id = useId();
    return (
      <div className="max-w-md space-y-2">
        <Label htmlFor={id}>Medical &amp; allergy notes</Label>
        <Textarea {...args} id={id} />
        {args['aria-invalid'] && (
          <p className="text-body-14 text-destructive">
            Please enter incident details before submitting.
          </p>
        )}
      </div>
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithValue: Story = {
  args: { defaultValue: 'Synthetic note: carry EpiPen during outdoor activities.' },
};
export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Read-only archived note.' },
};
export const ValidationError: Story = { args: { 'aria-invalid': true } };
