import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import BibleBeeAdminPage from '@/app/(admin)/bible-bee/page';
import { BibleBeeScenarioContext } from '../mocks/hooks';
import type { BibleBeeScenario } from '../features/guardian-biblebee-fixtures';

type ProgressScenario = Extract<BibleBeeScenario, 'Populated' | 'Empty'>;

function BibleBeeProgressPreview({ scenario }: { scenario: ProgressScenario }) {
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
    <BibleBeeScenarioContext.Provider value={scenario}>
      <QueryClientProvider client={client}>
        <BibleBeeAdminPage />
      </QueryClientProvider>
    </BibleBeeScenarioContext.Provider>
  );
}

const meta: Meta<{ scenario: ProgressScenario }> = {
  title: 'Features/Staff/Bible Bee Progress',
  args: { scenario: 'Populated' },
  argTypes: {
    scenario: { control: 'select', options: ['Populated', 'Empty'] },
  },
  parameters: {
    layout: 'padded',
    nextjs: { navigation: { pathname: '/bible-bee' } },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Full Admin/Leader Bible Bee workspace (`src/app/(admin)/bible-bee/page.tsx`) with Progress Tracking and Manage tabs.',
      },
    },
  },
  render: ({ scenario }) => <BibleBeeProgressPreview key={scenario} scenario={scenario} />,
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Empty: Story = { args: { scenario: 'Empty' } };
