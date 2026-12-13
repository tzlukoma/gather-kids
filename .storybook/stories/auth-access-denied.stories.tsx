import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import UnauthorizedPage from '@/app/unauthorized/page';
import { GatherSystemAuthProvider } from '@/components/auth/gathersystem-auth-context';
import { AuthProvider } from '../mocks/auth-context';
import { guardianUser } from '../fixtures';

interface AccessDeniedStoryArgs {
  gathersystem_auth: boolean;
  signedIn: boolean;
}

const meta: Meta<AccessDeniedStoryArgs> = {
  title: 'Features/Auth/Access Denied',
  args: {
    gathersystem_auth: false,
    signedIn: true,
  },
  argTypes: {
    gathersystem_auth: {
      control: 'boolean',
      description:
        'Feature flag toggle: Off renders Legacy card styling, On renders GatherSystem auth surface treatment.',
    },
    signedIn: {
      control: 'boolean',
      description: 'Whether a synthetic signed-in user is present.',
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
        pathname: '/unauthorized',
      },
    },
    docs: {
      description: {
        component:
          'Toggle `gathersystem_auth` in Controls or the top toolbar pill to inspect the Legacy vs. GatherSystem treatment of `/unauthorized`.',
      },
    },
  },
  render: ({ gathersystem_auth, signedIn }) => (
    <AuthProvider user={signedIn ? guardianUser : null}>
      <GatherSystemAuthProvider value={gathersystem_auth}>
        <section aria-label={gathersystem_auth ? 'GatherSystem' : 'Legacy'}>
          <UnauthorizedPage />
        </section>
      </GatherSystemAuthProvider>
    </AuthProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const SignedIn: Story = {};

export const SignedOut: Story = {
  args: {
    signedIn: false,
  },
};
