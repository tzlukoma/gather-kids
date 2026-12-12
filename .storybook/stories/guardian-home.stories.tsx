import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GuardianHomeGatherSystem } from '@/components/gatherKids/guardian-home-gathersystem';
import { GuardianShellProvider } from '@/components/gatherKids/guardian-shell-context';
import { HouseholdProfile } from '@/components/gatherKids/household-profile';
import { GuardianSkeleton } from '@/components/skeletons/guardian-skeleton';
import { AuthProvider } from '../mocks/auth-context';
import { FeatureScenarioContext, useHouseholdProfile } from '../mocks/hooks';
import { guardianUser } from '../fixtures';

type GuardianScenario = 'Populated' | 'Loading' | 'Empty';
const guardianScenarios: GuardianScenario[] = ['Populated', 'Loading', 'Empty'];

interface GuardianStoryArgs {
  scenario: GuardianScenario;
  gathersystem_guardian: boolean;
}

function GuardianHomeContent({ gathersystemGuardian }: { gathersystemGuardian: boolean }) {
  const { data: profileData, isLoading } = useHouseholdProfile('hh_synthetic_1');
  if (isLoading || !profileData) {
    return <GuardianSkeleton />;
  }
  return gathersystemGuardian ? (
    <GuardianHomeGatherSystem profileData={profileData} />
  ) : (
    <HouseholdProfile profileData={profileData} />
  );
}

function GuardianHomePreview({
  scenario,
  gathersystemGuardian,
}: {
  scenario: GuardianScenario;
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
  const label = gathersystemGuardian ? 'GatherSystem' : 'Legacy';

  return (
    <AuthProvider user={guardianUser}>
      <FeatureScenarioContext.Provider value={scenario}>
        <GuardianShellProvider value={gathersystemGuardian}>
          <QueryClientProvider client={client}>
            <section aria-label={label}>
              <GuardianHomeContent gathersystemGuardian={gathersystemGuardian} />
            </section>
          </QueryClientProvider>
        </GuardianShellProvider>
      </FeatureScenarioContext.Provider>
    </AuthProvider>
  );
}

const meta: Meta<GuardianStoryArgs> = {
  title: 'Features/Guardian/Home',
  args: {
    scenario: 'Populated',
    gathersystem_guardian: false,
  },
  argTypes: {
    gathersystem_guardian: {
      control: 'boolean',
      description: 'Feature flag toggle: Off renders Legacy HouseholdProfile, On renders GatherSystem Guardian Home.',
    },
    scenario: {
      control: 'select',
      options: guardianScenarios,
      description: 'Synthetic MSW dataset rendered by the guardian home screen.',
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
        pathname: '/household',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Toggle `gathersystem_guardian` in Controls or the top toolbar pill to switch between the Legacy (`HouseholdProfile`) and GatherSystem (`GuardianHomeGatherSystem`) guardian home experience.',
      },
    },
  },
  render: ({ scenario, gathersystem_guardian }) => (
    <GuardianHomePreview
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
export const Empty: Story = { args: { scenario: 'Empty' } };
