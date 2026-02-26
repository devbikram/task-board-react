import { en } from './en';
import { I18N_TEMPLATE_TOKEN_REGEX } from '../constants';
import type { LeafPaths, TranslationParams } from '../types';

type DictionaryNode = Record<string, unknown>;
type TokenReplaceArgs = [full: string, token: string];

export type TranslationKey = LeafPaths<typeof en>;

/** Reads a nested translation value by a dot-separated path. */
function resolveTemplate(source: DictionaryNode, path: string): string | undefined {
  const value = path.split('.').reduce<unknown>((current, segment) => {
    if (current && typeof current === 'object' && segment in current) {
      return (current as DictionaryNode)[segment];
    }

    return undefined;
  }, source);

  return typeof value === 'string' ? value : undefined;
}

/** Resolves a translation key and interpolates `{token}` placeholders. */
export function t(key: TranslationKey, params?: TranslationParams): string {
  const template = resolveTemplate(en as DictionaryNode, key) ?? key;

  if (!params) return template;

  return template.replace(I18N_TEMPLATE_TOKEN_REGEX, (...args: TokenReplaceArgs) => {
    const [, token] = args;
    const value = params[token];
    return value === undefined ? `{${token}}` : String(value);
  });
}
