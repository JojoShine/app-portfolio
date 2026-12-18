import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';
import { catalogImageUrl } from '../../app/config/env';
export const Canteen = createContext(null);
export const useFood = () => useContext(Canteen);
export const say = (content) => Toast.show({ content, duration: 1800 });
const pics = import.meta.glob('./assets/*.webp', { eager: true, import: 'default' });
export const pic = (name) => pics['./assets/' + name + '.webp'] ?? catalogImageUrl('canteen', name);
export function speak(text, speed) {
  if (!window.speechSynthesis) return say('当前设备不支持语音朗读');
  window.speechSynthesis.cancel();
  const audio = new SpeechSynthesisUtterance(text);
  audio.lang = 'zh-CN';
  audio.rate = speed === '慢速' ? 0.78 : 1;
  audio.onerror = (e) => {
    if (!['interrupted', 'canceled'].includes(e.error)) say('朗读不可用，请检查系统语音设置');
  };
  window.speechSynthesis.speak(audio);
}
