import { fn } from 'storybook/test';

// Storybook-only analytics stub; real PostHog browser analytics never load.
export const captureAnalyticsEvent = fn((_event: string, _properties?: Record<string, unknown>) => {});
