import type { Plugin } from 'vite';

export function mockBoundary(): Plugin {
  return {
    name: 'storybook-mocks-only', enforce: 'pre',
    load(id) {
      const path = id.replaceAll('\\', '/');
      if (/\/src\/(lib\/(dal(?:\.|\/)|database\/|supabase|analytics\/|flags\/)|app\/api\/|contexts\/auth-context\.)/.test(path)
        || /\/node_modules\/(?:@supabase|posthog-js|posthog-node)\//.test(path)) {
        throw new Error(`Storybook requires a mock for data service: ${path}`);
      }
    },
  };
}
