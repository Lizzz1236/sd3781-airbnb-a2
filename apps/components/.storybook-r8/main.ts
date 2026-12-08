import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';
import { mergeConfig } from 'vite';

const here = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const config: StorybookConfig = {
  stories: ['../src/components/Button/R8Button.stories.tsx', '../src/components/Card/R8Card.stories.tsx', './guest/**/*.stories.tsx'],
  staticDirs: [{ from: '../../stays/dist', to: '/guest-app' }, { from: '../../stays/public/media', to: '/media' }],
  framework: { name: '@storybook/react-vite', options: { builder: { viteConfigPath: here('../.storybook/vite.config.ts') } } },
  addons: ['@storybook/addon-essentials'],
  viteFinal: async (base) => mergeConfig(base, {
    plugins: [(await import('@tailwindcss/vite')).default()],
    resolve: { alias: { '@guest': here('../../stays/src'), '@': here('../src') }, dedupe: ['react', 'react-dom'] },
    server: { fs: { allow: [here('../..')] } },
  }),
};
export default config;
