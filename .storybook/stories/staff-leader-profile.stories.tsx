import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LeaderProfilePage from '@/app/(admin)/leaders/[leaderId]/page';
import { GatherSystemShellProvider } from '@/components/gatherKids/gathersystem-shell-context';
import { FeatureScenarioContext } from '../mocks/hooks';

type LeaderDetailScenario = 'Populated' | 'Loading';

interface LeaderDetailStoryArgs {
  scenario: LeaderDetailScenario;
  gathersystem_admin: boolean;
}

function LeaderDetailPreview({
  scenario,
  gathersystemAdmin,
}: {
  scenario: LeaderDetailScenario;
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
            <LeaderProfilePage />
          </section>
        </QueryClientProvider>
      </GatherSystemShellProvider>
    </FeatureScenarioContext.Provider>
  );
}

const meta: Meta<LeaderDetailStoryArgs> = {
  title: 'Features/Staff/Leader Detail',
  args: { scenario: 'Populated', gathersystem_admin: false },
  argTypes: {
    gathersystem_admin: { control: 'boolean' },
    scenario: { control: 'select', options: ['Populated', 'Loading'] },
  },
  parameters: {
    layout: 'padded',
    featureFlag: { key: 'gathersystem_admin', offLabel: 'Legacy', onLabel: 'GatherSystem' },
    nextjs: {
      navigation: {
        pathname: '/leaders/leader_synthetic_1',
        segments: [['leaderId', 'leader_synthetic_1']],
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Leader profile and ministry assignments editor (`src/app/(admin)/leaders/[leaderId]/page.tsx`).',
      },
    },
  },
  render: ({ scenario, gathersystem_admin }) => (
    <LeaderDetailPreview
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
