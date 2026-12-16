import { useLayoutEffect, useRef, useState } from 'react';
import P from 'prop-types';
import { venue } from './model';
import { StudioMark } from './Shared';
import intro from './assets/intro.mp4';
import './splash.css';

export default function Splash({ setVisible }) {
  const dialog = useRef(null);
  const [playing, setPlaying] = useState(false);
  const skip = () => setVisible(false);

  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    const video = node.querySelector('video');
    video.play().catch(() => setVisible(false));
    const timer = setTimeout(() => setVisible(false), 4200);
    return () => {
      clearTimeout(timer);
      node.close();
    };
  }, [setVisible]);

  return (
    <dialog
      ref={dialog}
      className={playing ? 'ad-intro playing' : 'ad-intro'}
      aria-label={venue.name + '开场'}
      onCancel={skip}
    >
      <video
        src={intro}
        muted
        playsInline
        aria-hidden="true"
        onPlaying={() => setPlaying(true)}
        onEnded={skip}
        onError={skip}
      />
      <button type="button" aria-label="跳过开场" onClick={skip}>
        <span className="ad-intro-mark"><StudioMark /></span>
        <span className="ad-skip">跳过</span>
        {playing && (
          <>
            <span className="ad-genre">HIP HOP</span>
            <span className="ad-genre">JAZZ</span>
            <span className="ad-genre">URBAN</span>
            <span className="ad-finale">
              <StudioMark />
              <b>KEEP DANCING</b>
            </span>
          </>
        )}
        <span className="ad-intro-caption">{venue.english}</span>
      </button>
    </dialog>
  );
}
Splash.propTypes = { setVisible: P.func.isRequired };
