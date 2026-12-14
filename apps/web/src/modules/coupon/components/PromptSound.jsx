import { useState } from 'react';
import { SoundOutline, SoundMuteOutline } from 'antd-mobile-icons';

export default function PromptSound() {
  const [enabled, setEnabled] = useState(() => sessionStorage.getItem('coupon-prompt-sound') !== 'off');

  function toggle() {
    sessionStorage.setItem('coupon-prompt-sound', enabled ? 'off' : 'on');
    setEnabled(!enabled);
  }

  return <button aria-pressed={enabled} aria-label="提示音" onClick={toggle}>
    {enabled ? <SoundOutline /> : <SoundMuteOutline />}提示音{enabled ? '开' : '关'}
  </button>;
}
