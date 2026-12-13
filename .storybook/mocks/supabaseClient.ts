import { fn } from 'storybook/test';

const syntheticSession = {
  access_token: 'sb-synthetic-token',
  refresh_token: 'sb-synthetic-refresh',
  user: {
    id: '00000000-0000-4000-8000-000000000633',
    email: 'guardian.synthetic@example.invalid',
    user_metadata: {
      role: 'GUARDIAN',
      has_password: false,
      onboarding_dismissed: false,
    },
  },
};

export const supabase = {
  auth: {
    getSession: fn(async () => ({
      data: { session: syntheticSession },
      error: null,
    })),
    refreshSession: fn(async () => ({
      data: { session: syntheticSession },
      error: null,
    })),
    getUser: fn(async () => ({
      data: { user: syntheticSession.user },
      error: null,
    })),
    signInWithPassword: fn(async () => ({
      data: { user: syntheticSession.user, session: syntheticSession },
      error: null,
    })),
    signInWithOtp: fn(async () => ({
      data: { user: null, session: null },
      error: null,
    })),
    signUp: fn(async () => ({
      data: { user: syntheticSession.user, session: null },
      error: null,
    })),
    updateUser: fn(async () => ({
      data: { user: { ...syntheticSession.user, user_metadata: { ...syntheticSession.user.user_metadata, has_password: true } } },
      error: null,
    })),
    resetPasswordForEmail: fn(async () => ({
      data: {},
      error: null,
    })),
    exchangeCodeForSession: fn(async (_code: string, _options?: unknown) => ({
      data: { session: syntheticSession, user: syntheticSession.user },
      error: null,
    })),
    signOut: fn(async () => ({ error: null })),
    onAuthStateChange: fn(() => ({
      data: { subscription: { unsubscribe: () => undefined } },
    })),
  },
};
