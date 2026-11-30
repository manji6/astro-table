// ルート"/"の挙動(site.config.tsのroot.behavior)に応じてdist/_redirectsを生成する。
// - ルール生成(buildRedirectRules)は純粋関数。テストは tests/root-redirects.test.ts
// - rootRedirectsIntegration は astro.config.mjs から登録するAstroインテグレーション
// - importしただけでは何も実行しない
import { rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * @param {object} input
 * @param {'default' | 'language' | 'page'} input.behavior
 * @param {string[]} input.locales
 * @param {string} input.defaultLocale
 * @returns {string[]} _redirectsのルール行
 */
export function buildRedirectRules({ behavior, locales, defaultLocale }) {
  // 単一ロケール、またはpageモードではリダイレクトしない
  if (locales.length <= 1 || behavior === 'page') return [];
  const fallback = `/  /${defaultLocale}/  302`;
  if (behavior === 'default') return [fallback];
  // language: Language条件付きルールを先に並べ、最後にフォールバック
  const localized = locales
    .filter((l) => l !== defaultLocale)
    .map((l) => `/  /${l}/  302  Language=${l}`);
  return [...localized, fallback];
}

/** @param {'default' | 'language' | 'page'} behavior */
export function rootRedirectsIntegration(behavior) {
  /** @type {import('astro').AstroConfig | undefined} */
  let resolved;
  return {
    name: 'root-redirects',
    hooks: {
      'astro:config:done': ({ config }) => {
        resolved = config;
      },
      'astro:build:done': ({ dir }) => {
        const i18n = resolved?.i18n;
        const rules = i18n
          ? buildRedirectRules({
              behavior,
              locales: i18n.locales.map((l) => (typeof l === 'string' ? l : l.path)),
              defaultLocale: i18n.defaultLocale,
            })
          : [];
        const target = fileURLToPath(new URL('_redirects', dir));
        if (rules.length === 0) {
          rmSync(target, { force: true });
          return;
        }
        writeFileSync(target, rules.join('\n') + '\n');
      },
    },
  };
}
