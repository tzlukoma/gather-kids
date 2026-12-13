import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export interface StorybookFeatureFlags {
  loginMagicEnabled: boolean;
  loginPasswordEnabled: boolean;
  loginGoogleEnabled: boolean;
  registrationDraftPersistenceEnabled: boolean;
}

const defaultFlags: StorybookFeatureFlags = {
  loginMagicEnabled: true,
  loginPasswordEnabled: true,
  loginGoogleEnabled: false,
  registrationDraftPersistenceEnabled: false,
};

const FeatureFlagContext = createContext<{
  flags: StorybookFeatureFlags;
  loading: boolean;
}>({
  flags: defaultFlags,
  loading: false,
});

export function FeatureFlagProvider({
  children,
  flags,
}: {
  children: ReactNode;
  flags?: Partial<StorybookFeatureFlags>;
}) {
  return (
    <FeatureFlagContext.Provider
      value={{
        flags: { ...defaultFlags, ...flags },
        loading: false,
      }}
    >
      {children}
    </FeatureFlagContext.Provider>
  );
}

export function useFeatureFlags() {
  return useContext(FeatureFlagContext);
}
