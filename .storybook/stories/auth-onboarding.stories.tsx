import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import OnboardingPage from '@/app/onboarding/page';
import { GatherSystemAuthProvider } from '@/components/auth/gathersystem-auth-context';

interface OnboardingStoryArgs {
  gathersystem_auth: boolean;
}

const meta: Meta<OnboardingStoryArgs> = {
  title: 'Features/Auth/Onboarding',
  args: {
    gathersystem_auth: false,
  },
  argTypes: {
    gathersystem_auth: {
      control: 'boolean',
      description:
        'Feature flag toggle: Off renders Legacy onboarding styling, On renders GatherSystem auth surface treatment.',
    },
  },
  parameters: {
    layout: 'fullscreen',
    featureFlag: {
      key: 'gathersystem_auth',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    nextjs: {
      navigation: {
        pathname: '/onboarding',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic session mock only. Toggle `gathersystem_auth` in Controls or the top toolbar pill to compare Legacy vs. GatherSystem password-setup onboarding.',
      },
    },
  },
  render: ({ gathersystem_auth }) => (
    <GatherSystemAuthProvider value={gathersystem_auth}>
      <section aria-label={gathersystem_auth ? 'GatherSystem' : 'Legacy'}>
        <OnboardingPage />
      </section>
    </GatherSystemAuthProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const OptionalPassword: Story = {};

export const RequiredForRegistration: Story = {
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/onboarding',
        query: { next: '/register' },
      },
    },
  },
};
