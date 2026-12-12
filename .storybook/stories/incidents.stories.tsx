import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { IncidentsContentLegacy } from '@/components/gatherKids/incidents-content-legacy';
import { IncidentsContentGatherSystem } from '@/components/gatherKids/incidents-content-gathersystem';
import { FeatureScenarioContext } from '../mocks/hooks';
import { featureScenarios, type FeatureScenario } from '../features/fixtures';

interface IncidentsStoryArgs {
  scenario: FeatureScenario;
  gathersystem_incidents: boolean;
}

function IncidentsPreview({
  scenario,
  gathersystemIncidents,
}: {
  scenario: FeatureScenario;
  gathersystemIncidents: boolean;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: Infinity,
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
          },
          mutations: { retry: false },
        },
      })
  );
  useEffect(() => () => client.clear(), [client]);
  const label = gathersystemIncidents ? 'GatherSystem' : 'Legacy';
  return (
    <FeatureScenarioContext.Provider value={scenario}>
      <QueryClientProvider client={client}>
        <section aria-label={label}>
          {gathersystemIncidents ? (
            <IncidentsContentGatherSystem />
          ) : (
            <IncidentsContentLegacy />
          )}
        </section>
      </QueryClientProvider>
    </FeatureScenarioContext.Provider>
  );
}

const meta: Meta<IncidentsStoryArgs> = {
  title: 'Features/Safety/Incidents',
  args: {
    scenario: 'Populated',
    gathersystem_incidents: false,
  },
  argTypes: {
    gathersystem_incidents: {
      control: 'boolean',
      description: 'Feature flag toggle: Off renders Legacy, On renders GatherSystem.',
    },
    scenario: {
      control: 'select',
      options: featureScenarios,
      description: 'Synthetic MSW dataset rendered by the incidents screen.',
    },
  },
  parameters: {
    layout: 'padded',
    featureFlag: {
      key: 'gathersystem_incidents',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    nextjs: {
      navigation: {
        pathname: '/incidents',
        query: { tab: 'view' },
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Toggle `gathersystem_incidents` in Controls or the top toolbar pill to switch between the Legacy (off) and GatherSystem (on) incidents workflow. Logging and acknowledging incidents update the local mock state only.',
      },
    },
  },
  render: ({ scenario, gathersystem_incidents }) => (
    <IncidentsPreview
      key={`${scenario}-${gathersystem_incidents}`}
      scenario={scenario}
      gathersystemIncidents={gathersystem_incidents}
    />
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const LogForm: Story = {
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/incidents',
        query: { tab: 'log' },
      },
    },
  },
};
export const Loading: Story = { args: { scenario: 'Loading' } };
export const Empty: Story = { args: { scenario: 'Empty' } };
export const Error: Story = { args: { scenario: 'Error' } };
