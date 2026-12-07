import { joinURL } from 'ufo';
import type { ProviderGetImage } from '@nuxt/image';
import { createOperationsGenerator } from '#image';

const operationsGenerator = createOperationsGenerator();

export const getImage: ProviderGetImage = (src, { modifiers = {}, baseURL = '' } = {}) => {
  if (/^(?:https?:)?\/\//i.test(src)) return { url: src };
  const operations = operationsGenerator(modifiers);
  const url = joinURL(baseURL, src);
  return { url: url + (operations ? (url.includes('?') ? '&' : '?') + operations : '') };
};
