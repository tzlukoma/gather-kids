import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LoginPage from '@/app/login/page';
import { BrandingProvider } from '@/contexts/branding-context';
import { FeatureFlagProvider } from '../mocks/feature-flag-context';

interface SignInStoryArgs {
  loginPasswordEnabled: boolean;
  loginMagicEnabled: boolean;
}

const meta: Meta<SignInStoryArgs> = {
  title: 'Features/Auth/Sign In',
  args: {
    loginPasswordEnabled: true,
    loginMagicEnabled: true,
  },
  argTypes: {
    loginPasswordEnabled: { control: 'boolean' },
    loginMagicEnabled: { control: 'boolean' },
  },
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      navigation: {
        pathname: '/login',
      },
    },
    docs: {
      description: {
        component:
          'Sign-in screen (`src/app/login/page.tsx`) rendered with synthetic branding and mocked auth actions.',
      },
    },
  },
  render: ({ loginPasswordEnabled, loginMagicEnabled }) => (
    <BrandingProvider>
      <FeatureFlagProvider flags={{ loginPasswordEnabled, loginMagicEnabled }}>
        <LoginPage />
      </FeatureFlagProvider>
    </BrandingProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const PasswordAndMagicLink: Story = {};

export const MagicLinkOnly: Story = {
  args: {
    loginPasswordEnabled: false,
    loginMagicEnabled: true,
  },
};
