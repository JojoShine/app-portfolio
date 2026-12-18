import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';
import { catalogImageUrl } from '../../shared/utils/image';
export const Sport = createContext(null);
export const useSport = () => useContext(Sport);
export const tell = (content) => Toast.show({ content, duration: 1750 });
const files = import.meta.glob('./assets/{i[0-7],logo,roof,stripe,stripe-light}.webp', { eager: true, import: 'default' });
export const src = (name) => files['./assets/' + name + '.webp'] ?? catalogImageUrl('sports', name);
export async function share(path) {
  const url = new URL(location.href);
  url.pathname = url.pathname.split('/sports')[0] + '/sports/' + path;
  url.search = '';
  try {
    await navigator.clipboard.writeText(url.href);
    tell('链接已复制');
  } catch {
    tell('无法复制，请用浏览器分享此页');
  }
}
