import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import SecuritySettingsPage from '@/app/settings/security/page';
import { AuthProvider } from '../mocks/auth-context';
import { guardianUser } from '../fixtures';

const meta: Meta<typeof SecuritySettingsPage> = {
  title: 'Features/Auth/Security Settings',
  component: SecuritySettingsPage,
  parameters: {
    layout: 'padded',
    nextjs: {
      navigation: {
        pathname: '/settings/security',
      },
    },
    docs: {
      description: {
        component:
          'Account security and password management page (`src/app/settings/security/page.tsx`) rendered with synthetic session state.',
      },
    },
  },
  render: () => (
    <AuthProvider user={guardianUser}>
      <SecuritySettingsPage />
    </AuthProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
