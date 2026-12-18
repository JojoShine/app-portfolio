import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';
import { catalogImageUrl } from '../../shared/utils/image';
export const Dance = createContext(null);
export const useDance = () => useContext(Dance);
export const art = (name) => catalogImageUrl('dance-studio', name);
export const notify = (content) => Toast.show({ content, duration: 1800 });
export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify('已复制');
  } catch {
    notify(text);
  }
}
