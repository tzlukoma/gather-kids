import { AuthRole, type BaseUser } from '@/lib/auth-types';

/** Always false inside Storybook so screens read from Storybook's MSW handlers rather than CI dummy-Supabase fallbacks. */
export function isOfflineSupabase(): boolean {
  return false;
}

export function isMailhogTestMode(): boolean {
  return false;
}

export function isTestAuthApiEnabled(): boolean {
  return false;
}

export function createOfflineSessionUser(email: string): Omit<BaseUser, 'assignedMinistryIds'> {
  return {
    uid: `storybook-${email.replace(/[^a-z0-9]/gi, '-')}`,
    displayName: email.split('@')[0] || 'User',
    email,
    is_active: true,
    metadata: { role: AuthRole.GUEST },
  };
}

export function persistOfflineSessionUser(_user: BaseUser): void {}
export function readOfflineSessionUser(): BaseUser | null {
  return null;
}
export function clearOfflineSessionUser(): void {}
