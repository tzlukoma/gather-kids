import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Preview } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { mswLoader } from 'msw-storybook-addon/csf3';
import { setupWorker } from 'msw/browser';
import MockDate from 'mockdate';
import { dashboardHandlers } from './dashboard/handlers';
import { featureHandlers } from './features/handlers';
import { AuthProvider } from './mocks/auth-context';
import '../src/app/globals.css';
import './preview.css';

function StoryProviders({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: {
    queries: { retry: false, staleTime: Infinity, refetchOnWindowFocus: false, refetchOnReconnect: false },
    mutations: { retry: false },
  } }));
  useEffect(() => () => client.clear(), [client]);
  return <AuthProvider><QueryClientProvider client={client}>{children}</QueryClientProvider></AuthProvider>;
}
const preview: Preview = {
  beforeEach: () => { MockDate.set('2026-12-06T16:00:00Z'); return () => MockDate.reset(); },
  loaders: [mswLoader(async () => {
    const worker = setupWorker(...featureHandlers, ...dashboardHandlers);
    await worker.start({ quiet: true, onUnhandledRequest(request, print) {
      const url = new URL(request.url);
      if (url.pathname.startsWith('/__storybook__/') || url.pathname.startsWith('/api/')) { print.error(); return; }
      if (url.origin === location.origin && (Boolean(request.destination) || /^\/(?:index\.json|project\.json|iframe\.html|assets\/|sb-|@vite|@react-refresh|virtual:)/.test(url.pathname))) return;
      print.error();
    } });
    return worker;
  })],
  decorators: [(Story, context) => <StoryProviders key={context.id}><Story /></StoryProviders>],
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'padded',
  },
};
export default preview;
