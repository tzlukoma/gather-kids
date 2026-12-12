import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import BrandingPage from '@/app/(admin)/branding/page';
import { GatherSystemShellProvider } from '@/components/gatherKids/gathersystem-shell-context';
import { FeatureScenarioContext } from '../mocks/hooks';

type BrandingScenario = 'Populated' | 'Loading' | 'Error';

interface BrandingStoryArgs {
  scenario: BrandingScenario;
  gathersystem_admin: boolean;
}

function BrandingPreview({
  scenario,
  gathersystemAdmin,
}: {
  scenario: BrandingScenario;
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
            <BrandingPage />
          </section>
        </QueryClientProvider>
      </GatherSystemShellProvider>
    </FeatureScenarioContext.Provider>
  );
}

const meta: Meta<BrandingStoryArgs> = {
  title: 'Features/Staff/Branding',
  args: { scenario: 'Populated', gathersystem_admin: false },
  argTypes: {
    gathersystem_admin: { control: 'boolean' },
    scenario: { control: 'select', options: ['Populated', 'Loading', 'Error'] },
  },
  parameters: {
    layout: 'padded',
    featureFlag: { key: 'gathersystem_admin', offLabel: 'Legacy', onLabel: 'GatherSystem' },
    nextjs: { navigation: { pathname: '/branding' } },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Organization branding and social links settings (`src/app/(admin)/branding/page.tsx`).',
      },
    },
  },
  render: ({ scenario, gathersystem_admin }) => (
    <BrandingPreview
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
export const Error: Story = { args: { scenario: 'Error' } };
