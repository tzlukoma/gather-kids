import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LeadersPage from '@/app/(admin)/leaders/page';
import { GatherSystemShellProvider } from '@/components/gatherKids/gathersystem-shell-context';
import { FeatureScenarioContext } from '../mocks/hooks';

type LeadersScenario = 'Populated' | 'Loading' | 'Empty';

interface LeadersStoryArgs {
  scenario: LeadersScenario;
  gathersystem_admin: boolean;
}

function LeadersPreview({
  scenario,
  gathersystemAdmin,
}: {
  scenario: LeadersScenario;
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
            <LeadersPage />
          </section>
        </QueryClientProvider>
      </GatherSystemShellProvider>
    </FeatureScenarioContext.Provider>
  );
}

const meta: Meta<LeadersStoryArgs> = {
  title: 'Features/Staff/Leaders',
  args: { scenario: 'Populated', gathersystem_admin: false },
  argTypes: {
    gathersystem_admin: { control: 'boolean' },
    scenario: { control: 'select', options: ['Populated', 'Loading', 'Empty'] },
  },
  parameters: {
    layout: 'padded',
    featureFlag: { key: 'gathersystem_admin', offLabel: 'Legacy', onLabel: 'GatherSystem' },
    nextjs: { navigation: { pathname: '/leaders' } },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Ministry leaders directory (`src/app/(admin)/leaders/page.tsx`) with search and `gathersystem_admin` shell styling.',
      },
    },
  },
  render: ({ scenario, gathersystem_admin }) => (
    <LeadersPreview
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
