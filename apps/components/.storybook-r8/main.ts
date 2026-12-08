import type { StorybookConfig } from '@storybook/react-vite';
import {fileURLToPath} from 'node:url';
import {mergeConfig} from 'vite';
const config:StorybookConfig={stories:['../src/components/Button/R8Button.stories.tsx','../src/components/Card/R8Card.stories.tsx'],staticDirs:['./static'],framework:{name:'@storybook/react-vite',options:{builder:{viteConfigPath:fileURLToPath(new URL('../.storybook/vite.config.ts',import.meta.url))}}},addons:['@storybook/addon-essentials'],viteFinal:async c=>mergeConfig(c,{plugins:[(await import('@tailwindcss/vite')).default()],resolve:{alias:{'@':fileURLToPath(new URL('../src',import.meta.url))}}})};export default config;
