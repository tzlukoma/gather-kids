import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CheckInContentLegacy } from '@/components/gatherKids/check-in-content-legacy';
import { CheckInContentGatherSystem } from '@/components/gatherKids/check-in-content-gathersystem';
import { FeatureScenarioContext } from '../mocks/hooks';
import { featureScenarios, type FeatureScenario } from '../features/fixtures';

interface DoorStoryArgs {
  scenario: FeatureScenario;
  gathersystem_door: boolean;
}

function DoorPreview({
  scenario,
  gathersystemDoor,
}: {
  scenario: FeatureScenario;
  gathersystemDoor: boolean;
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
  const label = gathersystemDoor ? 'GatherSystem' : 'Legacy';
  return (
    <FeatureScenarioContext.Provider value={scenario}>
      <QueryClientProvider client={client}>
        <section aria-label={label}>
          {gathersystemDoor ? <CheckInContentGatherSystem /> : <CheckInContentLegacy />}
        </section>
      </QueryClientProvider>
    </FeatureScenarioContext.Provider>
  );
}

const meta: Meta<DoorStoryArgs> = {
  title: 'Features/Door/Check-In',
  args: {
    scenario: 'Populated',
    gathersystem_door: false,
  },
  argTypes: {
    gathersystem_door: {
      control: 'boolean',
      description: 'Feature flag toggle: Off renders Legacy, On renders GatherSystem.',
    },
    scenario: {
      control: 'select',
      options: featureScenarios,
      description: 'Synthetic MSW dataset rendered by the door check-in screen.',
    },
  },
  parameters: {
    layout: 'padded',
    featureFlag: {
      key: 'gathersystem_door',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    nextjs: {
      navigation: {
        pathname: '/check-in',
        query: { event: 'evt_sunday_school' },
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Toggle `gathersystem_door` in Controls or the top toolbar pill to switch between the Legacy (off) and GatherSystem (on) check-in screen. Check-in, check-out, and transfer mutations update the local query cache only.',
      },
    },
  },
  render: ({ scenario, gathersystem_door }) => (
    <DoorPreview
      key={`${scenario}-${gathersystem_door}`}
      scenario={scenario}
      gathersystemDoor={gathersystem_door}
    />
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Loading: Story = { args: { scenario: 'Loading' } };
export const Empty: Story = { args: { scenario: 'Empty' } };
export const Error: Story = { args: { scenario: 'Error' } };
