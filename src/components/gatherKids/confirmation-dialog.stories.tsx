import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { ConfirmationDialog } from './confirmation-dialog';
import { Button } from '@/components/ui/button';

const meta: Meta<typeof ConfirmationDialog> = {
  title: 'Components/Overlays/Confirmation Dialog',
  component: ConfirmationDialog,
  tags: ['autodocs'],
  args: {
    isOpen: false,
    title: 'Confirm action',
    description: 'Are you sure you want to apply this change to the synthetic record?',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'default',
    onConfirm: fn(),
    onCancel: fn(),
  },
  render: function ConfirmationDialogStory(args) {
    const [open, setOpen] = useState(args.isOpen);
    return (
      <div className="p-2">
        <Button
          variant={args.variant === 'destructive' ? 'destructive' : 'outline'}
          onClick={() => setOpen(true)}>
          Open confirmation dialog
        </Button>
        <ConfirmationDialog
          {...args}
          isOpen={open}
          onConfirm={() => {
            args.onConfirm();
            setOpen(false);
          }}
          onCancel={() => {
            args.onCancel();
            setOpen(false);
          }}
        />
      </div>
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Destructive: Story = {
  args: {
    title: 'Delete synthetic scripture?',
    description: 'This removes the entry from the Synthetic 2026–2027 cycle.',
    confirmText: 'Delete',
    variant: 'destructive',
  },
};
