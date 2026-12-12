import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RegisterPageLegacy from '@/app/register/page-legacy';
import RegisterWizard from '@/components/gatherKids/registration-wizard';
import { AuthProvider } from '../mocks/auth-context';
import { FeatureFlagProvider } from '../mocks/feature-flag-context';
import { guardianUser } from '../fixtures';

interface RegistrationStoryArgs {
  gathersystem_registration: boolean;
}

function RegistrationPreview({
  gathersystemRegistration,
}: {
  gathersystemRegistration: boolean;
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
  const label = gathersystemRegistration ? 'GatherSystem' : 'Legacy';

  return (
    <AuthProvider user={guardianUser}>
      <FeatureFlagProvider>
        <QueryClientProvider client={client}>
          <section aria-label={label}>
            {gathersystemRegistration ? <RegisterWizard /> : <RegisterPageLegacy />}
          </section>
        </QueryClientProvider>
      </FeatureFlagProvider>
    </AuthProvider>
  );
}

const meta: Meta<RegistrationStoryArgs> = {
  title: 'Features/Registration/Family Wizard',
  args: {
    gathersystem_registration: false,
  },
  argTypes: {
    gathersystem_registration: {
      control: 'boolean',
      description:
        'Feature flag toggle: Off renders Legacy single-page registration, On renders GatherSystem 5-step Registration Wizard.',
    },
  },
  parameters: {
    layout: 'padded',
    featureFlag: {
      key: 'gathersystem_registration',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    nextjs: {
      navigation: {
        pathname: '/register',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic data only. Toggle `gathersystem_registration` in Controls or the top toolbar pill to compare Legacy (`register/page-legacy.tsx`) against GatherSystem (`registration-wizard/`). Submissions are mocked locally.',
      },
    },
  },
  render: ({ gathersystem_registration }) => (
    <RegistrationPreview
      key={String(gathersystem_registration)}
      gathersystemRegistration={gathersystem_registration}
    />
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
