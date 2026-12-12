import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Button } from '@/components/ui/button';
import type { Incident } from '@/lib/types';
import { IncidentDetailsDialog } from './incident-details-dialog';

const syntheticIncidents: Incident[] = [
  {
    incident_id: 'inc_synthetic_1',
    child_id: 'child_synthetic_1',
    child_name: 'Jordan Synthetic',
    description: 'Scraped knee during synthetic recess activity; cleaned and bandaged.',
    severity: 'medium',
    leader_id: 'Leader Synthetic',
    timestamp: '2026-12-06T15:10:00Z',
  },
  {
    incident_id: 'inc_synthetic_2',
    child_id: 'child_synthetic_1',
    child_name: 'Jordan Synthetic',
    description: 'Needed brief quiet break during group music.',
    severity: 'low',
    leader_id: 'Leader Synthetic',
    timestamp: '2026-12-06T15:35:00Z',
    admin_acknowledged_at: '2026-12-06T15:45:00Z',
  },
];

const meta: Meta<typeof IncidentDetailsDialog> = {
  title: 'Components/Domain/Incident Details Dialog (Legacy)',
  component: IncidentDetailsDialog,
  tags: ['autodocs'],
  args: {
    incidents: syntheticIncidents,
    onClose: fn(),
  },
  render: function IncidentDetailsDialogStory(args) {
    const [selected, setSelected] = useState<Incident[] | null>(null);
    return (
      <div className="p-2">
        <Button variant="outline" onClick={() => setSelected(args.incidents)}>
          Open legacy incident details ({args.incidents?.length ?? 0})
        </Button>
        <IncidentDetailsDialog
          incidents={selected}
          onClose={() => {
            args.onClose();
            setSelected(null);
          }}
        />
      </div>
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const MultipleIncidents: Story = {};

export const SingleHighSeverity: Story = {
  args: {
    incidents: [
      {
        ...syntheticIncidents[0],
        severity: 'high',
        description: 'Synthetic allergic reaction check; guardian notified promptly.',
      },
    ],
  },
};
