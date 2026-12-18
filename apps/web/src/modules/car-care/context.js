import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';
export const Auto = createContext(null);
export const useAuto = () => useContext(Auto);
export const say = (content) => Toast.show({ content, duration: 1700 });
const assets = import.meta.glob('./assets/*.webp', { eager: true, import: 'default' });
export const pic = (name) => assets['./assets/' + name + '.webp'];
export const toggle = (a, v) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
