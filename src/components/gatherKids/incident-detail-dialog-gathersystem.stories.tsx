import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { Button } from '@/components/ui/button';
import type { Incident } from '@/lib/types';
import { IncidentDetailDialogGatherSystem } from './incident-detail-dialog-gathersystem';

const pendingIncident: Incident = {
  incident_id: 'inc_synthetic_1',
  child_id: 'child_synthetic_1',
  child_name: 'Jordan Synthetic',
  description: 'Scraped knee during synthetic playground time; ice pack applied.',
  severity: 'medium',
  leader_id: 'Leader Synthetic',
  timestamp: '2026-12-06T15:10:00Z',
};

const acknowledgedIncident: Incident = {
  ...pendingIncident,
  incident_id: 'inc_synthetic_2',
  severity: 'low',
  admin_acknowledged_at: '2026-12-06T15:40:00Z',
};

const meta: Meta<typeof IncidentDetailDialogGatherSystem> = {
  title: 'Components/Domain/Incident Detail Dialog (GatherSystem)',
  component: IncidentDetailDialogGatherSystem,
  tags: ['autodocs'],
  args: {
    incident: pendingIncident,
    canAcknowledge: true,
    isAcknowledging: false,
    onAcknowledge: fn(),
    onClose: fn(),
  },
  render: function GatherSystemIncidentDetailStory(args) {
    const [selected, setSelected] = useState<Incident | null>(null);
    return (
      <div className="p-2">
        <Button variant="outline" onClick={() => setSelected(args.incident)}>
          Open GatherSystem incident detail
        </Button>
        <IncidentDetailDialogGatherSystem
          {...args}
          incident={selected}
          onAcknowledge={(id) => {
            args.onAcknowledge(id);
            setSelected(null);
          }}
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

export const PendingWithAcknowledge: Story = {};

export const Acknowledged: Story = {
  args: {
    incident: acknowledgedIncident,
    canAcknowledge: false,
  },
};
