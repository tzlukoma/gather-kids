import type { BaseUser } from '../src/lib/auth-types';

export const serviceDay = '2026-12-06';
export const adminUser = {
  uid: '00000000-0000-4000-8000-000000000632',
  email: 'storybook-admin@example.invalid',
  displayName: 'Storybook Admin',
  metadata: { role: 'ADMIN' },
  is_active: true,
  assignedMinistryIds: [],
} satisfies BaseUser;
