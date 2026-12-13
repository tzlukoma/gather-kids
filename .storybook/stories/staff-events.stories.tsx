import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { EventsAdmin } from '@/components/gatherKids/events-admin';
import { GatherSystemShellProvider } from '@/components/gatherKids/gathersystem-shell-context';
import { FeatureScenarioContext, UseEventsEndpointContext } from '../mocks/hooks';
import { featureScenarios, type FeatureScenario } from '../features/fixtures';

interface EventsStoryArgs {
  scenario: FeatureScenario;
  gathersystem_admin: boolean;
}

function EventsAdminPreview({
  scenario,
  gathersystemAdmin,
}: {
  scenario: FeatureScenario;
  gathersystemAdmin: boolean;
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

  return (
    <UseEventsEndpointContext.Provider value={true}>
      <FeatureScenarioContext.Provider value={scenario}>
        <GatherSystemShellProvider value={gathersystemAdmin}>
          <QueryClientProvider client={client}>
            <section aria-label={gathersystemAdmin ? 'GatherSystem' : 'Legacy'}>
              <EventsAdmin />
            </section>
          </QueryClientProvider>
        </GatherSystemShellProvider>
      </FeatureScenarioContext.Provider>
    </UseEventsEndpointContext.Provider>
  );
}

const meta: Meta<EventsStoryArgs> = {
  title: 'Features/Staff/Events',
  args: {
    scenario: 'Populated',
    gathersystem_admin: false,
  },
  argTypes: {
    gathersystem_admin: {
      control: 'boolean',
      description: 'Shell flag toggle: Off renders Legacy table chrome, On renders GatherSystem staff list styling.',
    },
    scenario: {
      control: 'select',
      options: featureScenarios,
    },
  },
  parameters: {
    layout: 'padded',
    featureFlag: {
      key: 'gathersystem_admin',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    nextjs: {
      navigation: {
        pathname: '/events',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Admin check-in events catalog (`EventsAdmin`), showing active and archived events, usage counts, and `gathersystem_admin` shell styling.',
      },
    },
  },
  render: ({ scenario, gathersystem_admin }) => (
    <EventsAdminPreview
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
