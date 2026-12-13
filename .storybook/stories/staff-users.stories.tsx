import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import UsersManagementPage from '@/app/(admin)/users/page';
import { FeatureScenarioContext } from '../mocks/hooks';

type UsersScenario = 'Populated' | 'Loading' | 'Empty';

function UsersPreview({ scenario }: { scenario: UsersScenario }) {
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
      <QueryClientProvider client={client}>
        <UsersManagementPage />
      </QueryClientProvider>
    </FeatureScenarioContext.Provider>
  );
}

const meta: Meta<{ scenario: UsersScenario }> = {
  title: 'Features/Staff/Users',
  args: { scenario: 'Populated' },
  argTypes: {
    scenario: { control: 'select', options: ['Populated', 'Loading', 'Empty'] },
  },
  parameters: {
    layout: 'padded',
    nextjs: { navigation: { pathname: '/users' } },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Admin user accounts and role management screen (`src/app/(admin)/users/page.tsx`).',
      },
    },
  },
  render: ({ scenario }) => <UsersPreview key={scenario} scenario={scenario} />,
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Loading: Story = { args: { scenario: 'Loading' } };
export const Empty: Story = { args: { scenario: 'Empty' } };
