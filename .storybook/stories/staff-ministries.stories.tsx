import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MinistriesPage from '@/app/(admin)/ministries/page';
import { GatherSystemShellProvider } from '@/components/gatherKids/gathersystem-shell-context';
import { FeatureScenarioContext, UseMinistriesEndpointContext } from '../mocks/hooks';

type MinistriesScenario = 'Populated' | 'Loading' | 'Empty';
const scenarios: MinistriesScenario[] = ['Populated', 'Loading', 'Empty'];

interface MinistriesStoryArgs {
  scenario: MinistriesScenario;
  gathersystem_admin: boolean;
}

function MinistriesPreview({
  scenario,
  gathersystemAdmin,
}: {
  scenario: MinistriesScenario;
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
    <UseMinistriesEndpointContext.Provider value={true}>
      <FeatureScenarioContext.Provider value={scenario}>
        <GatherSystemShellProvider value={gathersystemAdmin}>
          <QueryClientProvider client={client}>
            <section aria-label={gathersystemAdmin ? 'GatherSystem' : 'Legacy'}>
              <MinistriesPage />
            </section>
          </QueryClientProvider>
        </GatherSystemShellProvider>
      </FeatureScenarioContext.Provider>
    </UseMinistriesEndpointContext.Provider>
  );
}

const meta: Meta<MinistriesStoryArgs> = {
  title: 'Features/Staff/Ministries',
  args: {
    scenario: 'Populated',
    gathersystem_admin: false,
  },
  argTypes: {
    gathersystem_admin: {
      control: 'boolean',
      description: 'Shell flag toggle: Off renders Legacy admin styling, On renders GatherSystem staff styling.',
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
        pathname: '/ministries',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Admin Ministries, Ministry Groups, and Registration Cycles screen (`src/app/(admin)/ministries/page.tsx`).',
      },
    },
  },
  render: ({ scenario, gathersystem_admin }) => (
    <MinistriesPreview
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
