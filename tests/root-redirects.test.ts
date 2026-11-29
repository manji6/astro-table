import { describe, expect, it } from 'vitest';
import { buildRedirectRules } from '../scripts/root-redirects.mjs';

const multi = { locales: ['ja', 'en'], defaultLocale: 'ja' };

describe('buildRedirectRules', () => {
  it('default: デフォルトロケールへの302を1行だけ返す', () => {
    expect(buildRedirectRules({ behavior: 'default', ...multi })).toEqual(['/  /ja/  302']);
  });

  it('language: 非デフォルトロケールのLanguage条件行を先に、フォールバックを最後に並べる', () => {
    expect(
      buildRedirectRules({ behavior: 'language', locales: ['ja', 'en', 'fr'], defaultLocale: 'ja' }),
    ).toEqual(['/  /en/  302  Language=en', '/  /fr/  302  Language=fr', '/  /ja/  302']);
  });

  it('page: 空配列(ルートのページをそのまま表示する)', () => {
    expect(buildRedirectRules({ behavior: 'page', ...multi })).toEqual([]);
  });

  it('単一ロケールではどのモードでも空配列', () => {
    for (const behavior of ['default', 'language', 'page'] as const) {
      expect(buildRedirectRules({ behavior, locales: ['ja'], defaultLocale: 'ja' })).toEqual([]);
    }
  });
});
