import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { HomeView } from '@/components/gatherKids/home-view';
import { BrandingProvider } from '@/contexts/branding-context';
import { FeatureFlagProvider } from '../mocks/feature-flag-context';

const meta: Meta<typeof HomeView> = {
  title: 'Features/Public/Home',
  component: HomeView,
  args: {
    cycleName: 'Synthetic 2026–2027',
  },
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      navigation: {
        pathname: '/',
      },
    },
    docs: {
      description: {
        component:
          'Public landing page (`src/components/gatherKids/home-view.tsx`) introducing new and returning families to gatherKids registration.',
      },
    },
  },
  render: (args) => (
    <BrandingProvider>
      <FeatureFlagProvider>
        <HomeView {...args} />
      </FeatureFlagProvider>
    </BrandingProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const ActiveCycle: Story = {};

export const NoActiveCycle: Story = {
  args: {
    cycleName: null,
  },
};
