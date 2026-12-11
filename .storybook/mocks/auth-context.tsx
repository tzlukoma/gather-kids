import { createContext, useContext } from 'react';
import type { ContextType, ReactNode } from 'react';
import { fn } from 'storybook/test';
import { adminUser } from '../fixtures';

type AuthValue = NonNullable<ContextType<typeof import('../../src/contexts/auth-context').AuthContext>>;
export const AuthContext = createContext<AuthValue | undefined>(undefined);
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('Story requires the Storybook AuthProvider');
  return value;
}
export function AuthProvider({ children, user = adminUser }: { children: ReactNode; user?: AuthValue['user'] }) {
  return <AuthContext.Provider value={{ user, loading: false, userRole: user?.metadata.role ?? null,
    login: fn(), logout: fn(), setUserRole: fn(),
  }}>{children}</AuthContext.Provider>;
}
