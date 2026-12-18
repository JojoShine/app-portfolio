import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';
import { catalogImageUrl } from '../../shared/utils/image';
import brand from './assets/brand.webp';
export const Canteen = createContext(null);
export const useFood = () => useContext(Canteen);
export const say = (content) => Toast.show({ content, duration: 1800 });
export const pic = (name) => name === 'brand' ? brand : catalogImageUrl('canteen', name);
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
