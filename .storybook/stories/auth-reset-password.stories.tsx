import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import ResetPasswordPage from '@/app/auth/reset-password/page';

const meta: Meta<typeof ResetPasswordPage> = {
  title: 'Features/Auth/Reset Password',
  component: ResetPasswordPage,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      navigation: {
        pathname: '/auth/reset-password',
        query: { code: 'synthetic-recovery-code' },
      },
    },
    docs: {
      description: {
        component:
          'Password recovery screen (`src/app/auth/reset-password/page.tsx`) with mocked recovery code exchange and expired-link state.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const ValidRecoveryLink: Story = {};

export const MissingOrExpiredLink: Story = {
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/auth/reset-password',
        query: {},
      },
    },
  },
};
