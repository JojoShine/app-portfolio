import {useEffect, useRef} from 'react';
import PropTypes from 'prop-types';

// Draw the two overlapping ribbons once at high resolution.
function draw(canvas, mini) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(canvas.width / 390, 0, 0, canvas.height / 230, 0, 0);
  ctx.clearRect(0, 0, 390, 230);
  if (mini) {
    ctx.translate(-70, -28);
    ctx.scale(1.36, 1.32);
  }

  const colors = ['#67d7d1', '#39c3d7', '#4c91f7', '#6664f0', '#a16dfa', '#a597fc', '#60baff'];
  const gradient = ctx.createLinearGradient(0, 0, 390, 0);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));

  function glow(x, y, radius, color) {
    const fill = ctx.createRadialGradient(x, y, 1, x, y, radius);
    fill.addColorStop(0, color);
    fill.addColorStop(1, '#ffffff00');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 390, 230);
  }
  glow(120, 120, 140, '#85ebff4d');
  glow(255, 112, 130, '#c2a4ff55');

  ctx.strokeStyle = gradient;
  ctx.lineWidth = mini ? 2.5 : 0.72;
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 164; i++) {
      const t = i / 163;
      ctx.globalAlpha = (mini ? 0.56 : 0.115) + Math.pow(Math.abs(t - 0.5) * 2, 3) * 0.31;
      ctx.beginPath();
      if (layer === 0) {
        ctx.moveTo(-15, 140 - 36*t);
        ctx.bezierCurveTo(53, 156-86*t, 94, 10+202*t, 156, 81+80*t);
        ctx.bezierCurveTo(202, 134-25*t, 228, 242-232*t, 273, 151-97*t);
        ctx.bezierCurveTo(320, 96+28*t, 346, 77+96*t, 408, 109+18*t);
      } else {
        ctx.moveTo(-15, 104+35*t);
        ctx.bezierCurveTo(55, 101+17*t, 86, 211-25*t, 145, 139-42*t);
        ctx.bezierCurveTo(207, 67-75*t, 219, -6+162*t, 267, 91+45*t);
        ctx.bezierCurveTo(310, 173+2*t, 327, 137-69*t, 410, 98+20*t);
      }
      ctx.stroke();
    }
  }
}

export default function PolicyWave({mini = false}) {
  const canvas = useRef(null);
  useEffect(() => { draw(canvas.current, mini); }, [mini]);
  return <canvas ref={canvas} className={mini ? 'pm-wave-mini' : 'pm-wave'}
    width={mini ? 240 : 1560} height={mini ? 180 : 920} aria-hidden="true"/>;
}
PolicyWave.propTypes = {mini: PropTypes.bool};
