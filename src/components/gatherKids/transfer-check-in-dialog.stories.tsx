import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Button } from '@/components/ui/button';
import { eventNameLookup, FALLBACK_CHECK_IN_EVENTS } from '@/lib/check-in-events';
import { TransferCheckInDialog } from './transfer-check-in-dialog';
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
  guardians: [],
  household: null,
  emergencyContact: null,
  incidents: [],
};

const meta: Meta<typeof TransferCheckInDialog> = {
  title: 'Components/Domain/Transfer Check-In Dialog',
  component: TransferCheckInDialog,
  tags: ['autodocs'],
  args: {
    child: checkedInChild,
    isPending: false,
    events: FALLBACK_CHECK_IN_EVENTS,
    nameOf: eventNameLookup(FALLBACK_CHECK_IN_EVENTS),
    onClose: fn(),
    onTransfer: fn(async () => undefined),
  },
  render: function TransferDialogStory(args) {
    const [activeChild, setActiveChild] = useState<EnrichedChild | null>(null);
    return (
      <div className="p-2">
        <Button variant="outline" onClick={() => setActiveChild(args.child)}>
          Open transfer check-in dialog
        </Button>
        <TransferCheckInDialog
          {...args}
          child={activeChild}
          onClose={() => {
            args.onClose();
            setActiveChild(null);
          }}
          onTransfer={async (child, attendanceId, toEventId) => {
            await args.onTransfer(child, attendanceId, toEventId);
            setActiveChild(null);
          }}
        />
      </div>
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
