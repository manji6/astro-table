// @ts-check
import { defineConfig } from 'astro/config';
import siteConfig from './site.config.ts';
import { rootRedirectsIntegration } from './scripts/root-redirects.mjs';

// https://astro.build/config
// i18nはオプトイン機能。ja/enを実際にオプトインして使う。
// ルート"/"の挙動(dist/_redirects)はsite.config.tsのroot.behaviorで切り替える。
export default defineConfig({
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja', 'en'],
    routing: { prefixDefaultLocale: true },
  },
  integrations: [rootRedirectsIntegration(siteConfig.root.behavior)],
});
