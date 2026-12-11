import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)', './stories/**/*.@(mdx|stories.tsx)'],
  addons: ['@storybook/addon-docs'],
  storySorts: [{ method: 'alphabetical', order: [
    'Introduction', ['Overview', 'Contributing Stories', 'Coverage and Migration Map'],
    'Foundations', 'Components', 'Features', 'Comparisons',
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
      resolve: { alias: [
        { find: '@/contexts/auth-context', replacement: fileURLToPath(new URL('./mocks/auth-context.tsx', import.meta.url)) },
        { find: '@', replacement: fileURLToPath(new URL('../src', import.meta.url)) },
      ] },
    });
  },
};
export default config;
