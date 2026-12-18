import { createContext, useContext, useRef } from 'react';
import { Toast } from 'antd-mobile';
import { catalogImageUrl } from '../../shared/utils/image';
export const Paw = createContext(null);
export const usePaw = () => useContext(Paw);
export const tell = (content) => Toast.show({ content, duration: 1800 });
const photoFiles = import.meta.glob('./assets/{shampoo,waiting}.webp', { eager: true, import: 'default' });
export const src = (id) => photoFiles['./assets/' + id + '.webp'] ?? catalogImageUrl('pet-service', id);

export function useSwipe(count, set) {
  const start = useRef(null);
  return {
    onTouchStart: (e) => {
      start.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchEnd: (e) => {
      if (!start.current) return;
      const dx = start.current.clientX - e.changedTouches[0].clientX;
      const dy = start.current.clientY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4)
        set((i) => (i + Math.sign(dx) + count) % count);
      start.current = null;
    },
  };
}
