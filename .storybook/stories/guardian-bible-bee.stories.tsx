import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import HouseholdBibleBeePage from '@/app/household/bible-bee/page';
import { AuthProvider } from '../mocks/auth-context';
import { FeatureScenarioContext } from '../mocks/hooks';
import { guardianUser } from '../fixtures';

type FamilyBibleBeeScenario = 'Populated' | 'Empty';

interface FamilyBibleBeeStoryArgs {
  scenario: FamilyBibleBeeScenario;
}

function FamilyBibleBeePreview({ scenario }: { scenario: FamilyBibleBeeScenario }) {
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
    <AuthProvider user={guardianUser}>
      <FeatureScenarioContext.Provider value={scenario}>
        <QueryClientProvider client={client}>
          <HouseholdBibleBeePage />
        </QueryClientProvider>
      </FeatureScenarioContext.Provider>
    </AuthProvider>
  );
}

const meta: Meta<FamilyBibleBeeStoryArgs> = {
  title: 'Features/Bible Bee/Family Overview',
  args: {
    scenario: 'Populated',
  },
  argTypes: {
    scenario: {
      control: 'select',
      options: ['Populated', 'Empty'],
    },
  },
  parameters: {
    layout: 'padded',
    nextjs: {
      navigation: {
        pathname: '/household/bible-bee',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Guardian family-level Bible Bee overview (`/household/bible-bee` / `ParentBibleBeeView`) before drilling into one child.',
      },
    },
  },
  render: ({ scenario }) => <FamilyBibleBeePreview key={scenario} scenario={scenario} />,
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Empty: Story = { args: { scenario: 'Empty' } };
