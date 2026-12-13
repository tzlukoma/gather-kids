import { fileURLToPath } from 'node:url';
import remarkGfm from 'remark-gfm';
import { mockBoundary } from './mock-boundary';
import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)', './stories/**/*.@(mdx|stories.tsx)'],
  addons: [
    {
      name: '@storybook/addon-docs',
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
  ],
  staticDirs: ['./public'],
  storySorts: [{ method: 'alphabetical', order: [
    'Introduction', ['Overview', 'Contributing Stories', 'Coverage and Migration Map'],
    'Foundations', 'Components', 'Features',
  ] }],
  framework: {
    name: '@storybook/nextjs-vite',
    options: { nextConfigPath: fileURLToPath(new URL('./next.config.ts', import.meta.url)) },
  },
  core: { disableTelemetry: true },
  async viteFinal(config) {
    const { mergeConfig } = await import('vite');
    return mergeConfig(config, {
      // Never load local app credentials into the Storybook build.
      envDir: false,
      plugins: [mockBoundary()],
      resolve: { alias: [
        { find: /^@\/hooks\/data(?:\/(?:dashboard|attendance|users|ministries|leaders|children))?$/, replacement: fileURLToPath(new URL('./mocks/hooks.tsx', import.meta.url)) },
        { find: /^@\/lib\/dal\/registration-cycle-utils$/, replacement: fileURLToPath(new URL('./mocks/registration-cycle-utils.ts', import.meta.url)) },
        { find: /^@\/lib\/dal\/utils$/, replacement: fileURLToPath(new URL('./mocks/dal-utils.ts', import.meta.url)) },
        { find: /^@\/lib\/dal$/, replacement: fileURLToPath(new URL('./mocks/dal.ts', import.meta.url)) },
        { find: /^@\/lib\/db-utils$/, replacement: fileURLToPath(new URL('./mocks/dal.ts', import.meta.url)) },
        { find: /^@\/lib\/supabaseClient$/, replacement: fileURLToPath(new URL('./mocks/supabaseClient.ts', import.meta.url)) },
        { find: /^@\/lib\/offline-supabase$/, replacement: fileURLToPath(new URL('./mocks/offline-supabase.ts', import.meta.url)) },
        { find: /^@\/lib\/analytics\/browser$/, replacement: fileURLToPath(new URL('./mocks/analytics.ts', import.meta.url)) },
        { find: /^@\/contexts\/auth-context$/, replacement: fileURLToPath(new URL('./mocks/auth-context.tsx', import.meta.url)) },
        { find: /^@\/contexts\/feature-flag-context$/, replacement: fileURLToPath(new URL('./mocks/feature-flag-context.tsx', import.meta.url)) },
        { find: '@', replacement: fileURLToPath(new URL('../src', import.meta.url)) },
      ] },
    });
  },
};
export default config;
