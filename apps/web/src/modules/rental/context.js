import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';
export const Rental = createContext(null);
export const useRental = () => useContext(Rental);
export const tell = (content) => Toast.show({ content, duration: 1700 });
const files = import.meta.glob('./assets/*.webp', { eager: true, import: 'default' });
export const art = (name) => files['./assets/' + name + '.webp'];
export function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
