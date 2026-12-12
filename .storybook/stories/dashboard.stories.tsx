import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DashboardPreview } from '../dashboard/preview';
import { scenarios, type Scenario } from '../dashboard/fixtures';

interface DashboardStoryArgs {
  scenario: Scenario;
  gathersystem_admin: boolean;
}

const meta: Meta<DashboardStoryArgs> = {
  title: 'Features/Administration/Dashboard',
  args: {
    scenario: 'Populated',
    gathersystem_admin: false,
  },
  argTypes: {
    gathersystem_admin: {
      control: 'boolean',
      description: 'Feature flag toggle: Off renders Legacy, On renders GatherSystem.',
    },
    scenario: {
      control: 'select',
      options: scenarios,
      description: 'Synthetic MSW dataset rendered by the dashboard.',
    },
  },
  parameters: {
    layout: 'padded',
    featureFlag: {
      key: 'gathersystem_admin',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Toggle `gathersystem_admin` in Controls to switch between the Legacy (off) and GatherSystem (on) implementations for any state. Error injects HTTP 500: both current implementations log a warning and show fallback zero/empty values, with no dedicated error banner. Loading stays pending. Acknowledgement updates the local query cache only.',
      },
    },
  },
  render: ({ scenario, gathersystem_admin }) => (
    <DashboardPreview
      key={`${scenario}-${gathersystem_admin}`}
      scenario={scenario}
      gathersystemAdmin={gathersystem_admin}
    />
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Loading: Story = { args: { scenario: 'Loading' } };
export const Empty: Story = { args: { scenario: 'Empty' } };
export const Error: Story = { args: { scenario: 'Error' } };
