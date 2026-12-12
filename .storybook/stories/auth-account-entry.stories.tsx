import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LegacyCreateAccountPage from '@/app/create-account/create-account-legacy';
import MagicLinkAccountEntry from '@/app/create-account/magic-link-account-entry';
import { BrandingProvider } from '@/contexts/branding-context';
import { FeatureFlagProvider } from '../mocks/feature-flag-context';

interface AccountEntryStoryArgs {
  gathersystem_account_entry: boolean;
}

const meta: Meta<AccountEntryStoryArgs> = {
  title: 'Features/Auth/Account Entry',
  args: {
    gathersystem_account_entry: false,
  },
  argTypes: {
    gathersystem_account_entry: {
      control: 'boolean',
      description:
        'Feature flag toggle: Off renders Legacy password sign-up, On renders GatherSystem Magic Link account entry.',
    },
  },
  parameters: {
    layout: 'fullscreen',
    featureFlag: {
      key: 'gathersystem_account_entry',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    nextjs: {
      navigation: {
        pathname: '/create-account',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic auth mocks only. Toggle `gathersystem_account_entry` in Controls or the top toolbar pill to switch between Legacy password account creation and the GatherSystem magic-link entry flow.',
      },
    },
  },
  render: ({ gathersystem_account_entry }) => (
    <BrandingProvider>
      <FeatureFlagProvider>
        <section aria-label={gathersystem_account_entry ? 'GatherSystem' : 'Legacy'}>
          {gathersystem_account_entry ? <MagicLinkAccountEntry /> : <LegacyCreateAccountPage />}
        </section>
      </FeatureFlagProvider>
    </BrandingProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
