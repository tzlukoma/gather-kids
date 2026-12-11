import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Preview } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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
  decorators: [(Story, context) => <StoryProviders key={context.id}><Story /></StoryProviders>],
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'padded',
  },
};
export default preview;
