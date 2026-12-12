import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Button } from '@/components/ui/button';
import { CheckoutDialog } from './checkout-dialog';
import type { EnrichedChild } from './check-in-view';

const checkedInChild: EnrichedChild = {
  child_id: 'child_synthetic_1',
  household_id: 'hh_synthetic_1',
  first_name: 'Jordan',
  last_name: 'Synthetic',
  dob: '2018-04-12',
  grade: '3',
  is_active: true,
  created_at: '2026-09-01T12:00:00Z',
  updated_at: '2026-09-01T12:00:00Z',
  age: 8,
  activeAttendance: {
    attendance_id: 'att_synthetic_1',
    event_id: 'evt_sunday_school',
    child_id: 'child_synthetic_1',
    date: '2026-12-06',
    check_in_at: '2026-12-06T14:15:00Z',
    checked_in_by: 'staff_synthetic_1',
  },
  guardians: [
    {
      guardian_id: 'guard_synthetic_1',
      household_id: 'hh_synthetic_1',
      first_name: 'Taylor',
      last_name: 'Synthetic',
      mobile_phone: '555-010-1234',
      relationship: 'Parent',
      is_primary: true,
      created_at: '2026-09-01T12:00:00Z',
      updated_at: '2026-09-01T12:00:00Z',
    },
  ],
  household: null,
  emergencyContact: {
    contact_id: 'ec_synthetic_1',
    household_id: 'hh_synthetic_1',
    first_name: 'Morgan',
    last_name: 'Synthetic',
    mobile_phone: '555-010-5678',
    relationship: 'Aunt',
  },
  incidents: [],
};

const teenChild: EnrichedChild = {
  ...checkedInChild,
  child_id: 'child_synthetic_teen',
  first_name: 'Riley',
  dob: '2012-02-15',
  grade: '8',
  age: 14,
};

const meta: Meta<typeof CheckoutDialog> = {
  title: 'Components/Domain/Checkout Dialog',
  component: CheckoutDialog,
  tags: ['autodocs'],
  args: {
    child: checkedInChild,
    onClose: fn(),
    onCheckout: fn(),
  },
  render: function CheckoutDialogStory(args) {
    const [activeChild, setActiveChild] = useState<EnrichedChild | null>(null);
    return (
      <div className="p-2 flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => setActiveChild(args.child)}>
          Open checkout dialog (PIN: 1234)
        </Button>
        <CheckoutDialog
          child={activeChild}
          onClose={() => {
            args.onClose();
            setActiveChild(null);
          }}
          onCheckout={(childId, attendanceId, verifier) => {
            args.onCheckout(childId, attendanceId, verifier);
            setActiveChild(null);
          }}
        />
      </div>
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const StandardPinCheckout: Story = {};

export const TeenSelfCheckoutEligible: Story = {
  args: {
    child: teenChild,
  },
};
