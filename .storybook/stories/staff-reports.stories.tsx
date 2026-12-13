import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ReportsPage from '@/app/(admin)/reports/page';
import { GatherSystemShellProvider } from '@/components/gatherKids/gathersystem-shell-context';
import { FeatureScenarioContext } from '../mocks/hooks';
import { featureScenarios, type FeatureScenario } from '../features/fixtures';

interface ReportsStoryArgs {
  scenario: FeatureScenario;
  gathersystem_admin: boolean;
}

function ReportsPreview({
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
    <FeatureScenarioContext.Provider value={scenario}>
      <GatherSystemShellProvider value={gathersystemAdmin}>
        <QueryClientProvider client={client}>
          <section aria-label={gathersystemAdmin ? 'GatherSystem' : 'Legacy'}>
            <ReportsPage />
          </section>
        </QueryClientProvider>
      </GatherSystemShellProvider>
    </FeatureScenarioContext.Provider>
  );
}

const meta: Meta<ReportsStoryArgs> = {
  title: 'Features/Staff/Reports',
  args: { scenario: 'Populated', gathersystem_admin: false },
  argTypes: {
    gathersystem_admin: { control: 'boolean' },
    scenario: { control: 'select', options: featureScenarios },
  },
  parameters: {
    layout: 'padded',
    featureFlag: { key: 'gathersystem_admin', offLabel: 'Legacy', onLabel: 'GatherSystem' },
    nextjs: { navigation: { pathname: '/reports' } },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Emergency checked-in roster and attendance rollup export reports (`src/app/(admin)/reports/page.tsx`).',
      },
    },
  },
  render: ({ scenario, gathersystem_admin }) => (
    <ReportsPreview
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
