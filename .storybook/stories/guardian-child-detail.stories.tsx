import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import GuardianChildPage from '@/app/household/children/[childId]/page';
import { GuardianShellProvider } from '@/components/gatherKids/guardian-shell-context';
import { AuthProvider } from '../mocks/auth-context';
import { FeatureScenarioContext } from '../mocks/hooks';
import { guardianUser } from '../fixtures';

type ChildDetailScenario = 'Populated' | 'Loading';

interface GuardianChildStoryArgs {
  scenario: ChildDetailScenario;
  gathersystem_guardian: boolean;
}

function GuardianChildPreview({
  scenario,
  gathersystemGuardian,
}: {
  scenario: ChildDetailScenario;
  gathersystemGuardian: boolean;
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
    <AuthProvider user={guardianUser}>
      <FeatureScenarioContext.Provider value={scenario}>
        <GuardianShellProvider value={gathersystemGuardian}>
          <QueryClientProvider client={client}>
            <section aria-label={gathersystemGuardian ? 'GatherSystem' : 'Legacy'}>
              <GuardianChildPage />
            </section>
          </QueryClientProvider>
        </GuardianShellProvider>
      </FeatureScenarioContext.Provider>
    </AuthProvider>
  );
}

const meta: Meta<GuardianChildStoryArgs> = {
  title: 'Features/Guardian/Child Detail',
  args: {
    scenario: 'Populated',
    gathersystem_guardian: false,
  },
  argTypes: {
    gathersystem_guardian: {
      control: 'boolean',
      description:
        'Feature flag toggle: Off renders Legacy ChildCard detail, On renders GatherSystem GuardianChildGatherSystem.',
    },
    scenario: {
      control: 'select',
      options: ['Populated', 'Loading'],
    },
  },
  parameters: {
    layout: 'padded',
    featureFlag: {
      key: 'gathersystem_guardian',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    nextjs: {
      navigation: {
        pathname: '/household/children/child_synthetic_1',
        segments: [['childId', 'child_synthetic_1']],
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Toggle `gathersystem_guardian` in Controls or the top toolbar pill to compare the Legacy vs. GatherSystem guardian child detail page.',
      },
    },
  },
  render: ({ scenario, gathersystem_guardian }) => (
    <GuardianChildPreview
      key={`${scenario}-${gathersystem_guardian}`}
      scenario={scenario}
      gathersystemGuardian={gathersystem_guardian}
    />
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const Loading: Story = { args: { scenario: 'Loading' } };
