import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RostersPage from '@/app/(admin)/rosters/page';
import { GatherSystemShellProvider } from '@/components/gatherKids/gathersystem-shell-context';
import { FeatureScenarioContext } from '../mocks/hooks';

type RostersScenario = 'Populated' | 'Loading' | 'Empty';
const scenarios: RostersScenario[] = ['Populated', 'Loading', 'Empty'];

interface RostersStoryArgs {
  scenario: RostersScenario;
  gathersystem_admin: boolean;
}

function RostersPreview({
  scenario,
  gathersystemAdmin,
}: {
  scenario: RostersScenario;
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
    <FeatureScenarioContext.Provider value={scenario}>
      <GatherSystemShellProvider value={gathersystemAdmin}>
        <QueryClientProvider client={client}>
          <section aria-label={gathersystemAdmin ? 'GatherSystem' : 'Legacy'}>
            <RostersPage />
          </section>
        </QueryClientProvider>
      </GatherSystemShellProvider>
    </FeatureScenarioContext.Provider>
  );
}

const meta: Meta<RostersStoryArgs> = {
  title: 'Features/Staff/Rosters',
  args: {
    scenario: 'Populated',
    gathersystem_admin: false,
  },
  argTypes: {
    gathersystem_admin: {
      control: 'boolean',
      description: 'Shell flag toggle: Off renders Legacy roster styling, On renders GatherSystem staff table treatment.',
    },
    scenario: {
      control: 'select',
      options: scenarios,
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
        pathname: '/rosters',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Ministry rosters and live attendance view (`src/app/(admin)/rosters/page.tsx`).',
      },
    },
  },
  render: ({ scenario, gathersystem_admin }) => (
    <RostersPreview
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
