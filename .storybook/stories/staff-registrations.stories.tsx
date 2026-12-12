import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RegistrationsPage from '@/app/(admin)/registrations/page';
import { FeatureScenarioContext, UseMinistriesEndpointContext } from '../mocks/hooks';

type RegScenario = 'Populated' | 'Loading' | 'Empty';

function RegistrationsPreview({ scenario }: { scenario: RegScenario }) {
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
        <QueryClientProvider client={client}>
          <RegistrationsPage />
        </QueryClientProvider>
      </FeatureScenarioContext.Provider>
    </UseMinistriesEndpointContext.Provider>
  );
}

const meta: Meta<{ scenario: RegScenario }> = {
  title: 'Features/Staff/Registrations',
  args: { scenario: 'Populated' },
  argTypes: {
    scenario: { control: 'select', options: ['Populated', 'Loading', 'Empty'] },
  },
  parameters: {
    layout: 'padded',
    nextjs: { navigation: { pathname: '/registrations' } },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Admin household registrations directory (`src/app/(admin)/registrations/page.tsx`) with cycle, ministry, and search filters.',
      },
    },
  },
  render: ({ scenario }) => <RegistrationsPreview key={scenario} scenario={scenario} />,
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Loading: Story = { args: { scenario: 'Loading' } };
export const Empty: Story = { args: { scenario: 'Empty' } };
