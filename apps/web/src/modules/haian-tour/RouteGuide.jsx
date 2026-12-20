import { useState } from 'react';
import { CheckCircle, ListBullets, MapTrifold } from '@phosphor-icons/react';
import { useTour } from './context';
import { places, routes } from './model';
import { Row } from './UI';
import './route-guide.css';

// 游线按参观顺序排布，短线共用前两站的河岸。
const stops = [[96, 94], [264, 157], [89, 232], [251, 309], [101, 391]];
const shortNames = { newm: '市博物馆新馆', church: '参政会会址纪念馆', plan: '城市规划展览馆' };
const trail = 'M96 94 C151 94 156 55 181 70 S142 159 213 157 H264';
const onward = ' C307 195 214 177 181 193 S184 235 135 232 H89 C45 268 111 261 154 263 S159 314 211 309 H251 C309 353 210 331 193 368 S155 391 101 391';

function Landmarks() {
  return (
    <defs>
      <g id="ht-eaves">
        <path fill="#384f54" d="M-46 0Q-29 1-24-15H24Q29 1 46 0Q35 8 0 6T-46 0"/>
        <path d="M-30-17Q-29-13-20-14H20Q29-13 30-17M-45 0Q0 8 45 0" fill="none" stroke="#233b44" strokeWidth="2"/>
        <path d="M-24-12L-32 0M-17-12L-22 1M-9-12L-11 2M0-12V2M9-12L11 2M17-12L22 1M24-12L32 0" stroke="#8ca5a2" strokeWidth="1.5"/>
      </g>
      <g id="ht-hall">
        <path fill="#f9e4bb" d="M-35-23H35V0H-35Z"/>
        <path stroke="#995136" strokeWidth="3" d="M-34-22V0M-12-22V0M12-22V0M34-22V0M-37-19H37"/>
        <path fill="var(--glass)" d="M-29-14H-17V-5H-29ZM17-14H29V-5H17ZM-8 0V-15H8V0"/>
        <path stroke="#985139" d="M0-16V0M-23-16V-4M23-16V-4M-30-9H-16M16-9H30"/>
        <use href="#ht-eaves" y="-25"/>
      </g>
      <g id="ht-museum">
        <use href="#ht-hall" transform="translate(-14 -2) scale(.82)"/>
        <path fill="#ba6035" d="M12-44Q31-47 45-44L41-34C68-21 44-8 39-1H18C10-9-8-24 16-34Z"/>
        <path fill="#ea9952" d="M14-41H39L36-33Q9-21 23-3L18-1Q-10-22 16-34Z"/>
        <ellipse cx="28.5" cy="-44" rx="16" ry="2.8" fill="#783923" stroke="#efa664" strokeWidth="2"/>
        <path stroke="#773c27" strokeWidth="2" fill="none" d="M15-34Q29-31 42-34M7-25Q28-20 50-25M6-15Q27-10 50-15M7-22L13-16L19-20L25-15L31-20L37-16L43-21L50-18"/>
      </g>
      <g id="ht-newm">
        <path fill="#a5643c" d="M-43 0V-26L-13-38L38-32V0"/>
        <path fill="#f4cf98" d="M-43 0V-26H14V0"/>
        <path fill="var(--glass)" d="M-38-20H8V-3H-38Z"/>
        <path stroke="#ffe6b5" strokeWidth="3" d="M-31-22V0M-23-22V0M-15-22V0M-7-22V0M1-22V0M20-26V-4M27-27V-6M34-28V-8"/>
        <path fill="#385660" d="M-50-25L-23-45L49-36L15-24Z"/>
        <path fill="#688883" d="M-50-25L-23-45L7-40L17-25Z"/>
        <path d="M-50-25H16L47-35M-47-1H18L42-8" stroke="#fff0ce" strokeWidth="3" fill="none"/>
      </g>
      <g id="ht-han">
        <use href="#ht-hall" transform="translate(0 -17) scale(.78)"/>
        <use href="#ht-hall" transform="scale(1 .85)"/>
        <path d="M-31-18V-8M31-18V-8" stroke="#995238" strokeWidth="2"/>
        <path d="M-31-13H-30M30-13H31" stroke="#ed5d30" strokeLinecap="round" strokeWidth="7"/>
      </g>
      <g id="ht-church">
        <path fill="#c66d48" d="M-39 0V-29H39V0Z"/>
        <path fill="#644238" d="M-46-28L-33-40H33L46-28Z"/>
        <path fill="#f7d59e" d="M-18 0V-34L0-52L18-34V0"/>
        <path d="M-23-31L0-53L23-31M-43 0H43" stroke="#95462e" strokeWidth="4" fill="none"/>
        <path fill="var(--glass)" d="M-8 0V-17a8 8 0 0116 0V0M-34-6V-18a5 5 0 0110 0V-6M24-6V-18a5 5 0 0110 0V-6"/>
        <circle cy="-34" r="5" fill="#87553d" stroke="#fff4db" strokeWidth="2"/>
      </g>
      <g id="ht-plan">
        <path fill="#438395" d="M-43-28L-5-42L45-26L37 0H-36Z"/>
        <path fill="#8dc8c5" d="M-42-29L-20-23L-9 0H-37Z"/>
        <path stroke="#f1f1da" strokeWidth="2" d="M-22-25L-13 0M-12-23L-6 0M0-23V0M12-23L6 0M23-24L15 0M33-26L24 0M-41-14H40"/>
        <path fill="#fff3d3" d="M-52-37Q-15-17 48-40L41-28Q-9-11-48-30ZM-41-3H41V2H-41Z"/>
      </g>
      <g id="ht-water">
        <path d="M-49-2Q-33 3 0-2T49-2M-38 4H33" stroke="#4a9eaa" strokeWidth="3" fill="none"/>
        <use href="#ht-boat" transform="scale(2) translate(0 -6)"/>
      </g>
      <g id="ht-market">
        <use href="#ht-han"/>
        <path d="M-51-29Q0 2 51-29" stroke="#e58b42" fill="none"/>
        <path d="M-44-23h.1m16 7h.1m18 4h.1m18 0h.1m18-4h.1m17-7h.1" stroke="#f86238" strokeWidth="8" strokeLinecap="round"/>
      </g>
      <g id="ht-bbq">
        <path d="M-32 0V-32H32V0M-38-6H38" stroke="#9c5b38" strokeWidth="5" fill="none"/>
        <path fill="#dc5837" d="M-41-22L-31-41H31L41-22Z"/>
        <path d="M-20-40L-27-22M0-40V-22M20-40L27-22" stroke="#fff1c2" strokeWidth="11"/>
        <path d="M-18-9L-11-20M-4-8L3-19M10-9L17-20" stroke="#d98a34" strokeWidth="6"/>
      </g>
    </defs>
  );
}

function Riverside() {
  return (
    <>
      <defs>
        <g id="ht-tree">
          <ellipse rx="11" ry="3" fill="#214639" opacity=".13"/>
          <path fill="currentColor" d="M0-32C9-32 20-4 0-5C-19-5-10-32 0-32"/>
          <path fill="#fff8b4" opacity=".36" d="M-2-31Q-10-16 0-6C-15-7-10-29-2-31"/>
          <path stroke="#705836" strokeWidth="1.4" d="M0 0V-20M0-11L-5-17M0-15L4-20"/>
        </g>
        <g id="ht-grove">
          <use href="#ht-tree" transform="translate(-11 -2) scale(.72)" color="#d8ab4b"/>
          <use href="#ht-tree" transform="translate(3 0)" color="#498476"/>
          <use href="#ht-tree" transform="translate(13 3) scale(.57)" color="#94a756"/>
        </g>
        <g id="ht-boat">
          <path fill="#835333" d="M-22 0Q-2 5 22-1L16 6H-15Z"/>
          <path fill="#bf8b4b" d="M-12 1Q-11-8-6-8H7L10 1"/>
          <path fill="#573827" d="M-12 1Q-9-14-4 1Z"/>
          <path stroke="#835333" d="M11-13L22 9"/>
          <circle cx="13" cy="-10" r="2.5" fill="#43302a"/>
          <path fill="#314d51" d="M10 1L13-9L17 0Z"/>
        </g>
        <g id="ht-bridge">
          <path d="M-26 3Q0-18 26 3" fill="none" stroke="#956749" strokeWidth="10"/>
          <path d="M-25 1Q0-21 25 1M-25-5Q0-27 25-5M-24 1V-9M-12-7V-17M0-9V-20M12-7V-17M24 1V-9" stroke="#faebc5" strokeWidth="2" fill="none"/>
        </g>
        <path id="ht-stream" d="M-22 100C43 172 108 108 173 154S275 228 388 198M-22 217Q31 212 54 137M-24 305Q104 270 159 345T258 454"/>
      </defs>
      <g fill="var(--grove)">
        <path d="M0 85Q75-23 169 43T360 10V0H0ZM0 301Q69 242 99 294T0 393ZM360 116Q315 88 360 54ZM360 234Q294 194 307 255T360 308ZM210 432Q280 337 360 376V432Z"/>
        <path opacity=".6" d="M0 47Q56 6 123 21T214 0H0ZM180 124Q202 45 298 53T360 28V112ZM0 434V380Q107 343 164 434Z"/>
      </g>
      <g fill="none" strokeLinecap="round">
        <path stroke="var(--lane)" strokeWidth="7" d="M-8 56L35 107L132 105L183 33L305 70L370 50M200-4L221 84L346 146L310 235L374 253M-5 249L114 188L152 231L65 288L7 284M135 450L174 382L116 315L225 240L263 267L381 331M222 442L284 338L371 354"/>
        <use href="#ht-stream" stroke="var(--lane)" strokeWidth="39"/>
        <use href="#ht-stream" stroke="var(--river)" strokeWidth="32"/>
        <path d="M13 124l12 6m1 7l15 2m44-2l17-1m-9 7h7m104 27l13 8m57 29l23 2m-6 6h8m22-6l27-5M19 296l16-2m-8 6h13m94 28l12 11m16 21l8 10m36 37l21 13" stroke="#fff" opacity=".62" strokeWidth="2"/>
      </g>
      <use href="#ht-boat" transform="translate(117 131) rotate(9) scale(.75)"/>
      <use href="#ht-boat" transform="translate(72 297) rotate(6) scale(.8)"/>
      <use href="#ht-bridge" transform="translate(29 179) rotate(32) scale(.9)"/>
      <use href="#ht-bridge" transform="translate(106 303) rotate(-60) scale(.9)"/>
      {[[24,72],[151,39],[217,51],[321,95],[24,225],[148,187],[338,278],[17,274],[154,307],[27,361],[326,377],[281,409]].map(([x,y], i) =>
        <use key={`${x}-${y}`} href="#ht-grove" transform={`translate(${x} ${y}) scale(${[.93,.58,.74][i % 3]})`}/>
      )}
      <g transform="translate(319 37)" fill="var(--a)">
        <circle r="15" fill="none" stroke="currentColor" opacity=".38"/>
        <path d="M-22 0L-4-4L0-22L4-4L22 0L4 4L0 22L-4 4Z" opacity=".45"/>
        <path d="M0-23L5 5L0 2L-5 5Z"/>
        <circle r="2" fill="var(--base)"/>
      </g>
      <path d="M164 23q5-1 7 4q1-6 7-6m8 12q3-1 5 2q1-4 5-4" stroke="var(--muted)" strokeLinecap="round" fill="none"/>
    </>
  );
}

export default function RouteGuide() {
  const { page, go, s, update } = useTour();
  const [list, showList] = useState(false);
  const items = routes[page];
  const visited = new Set(s.foot.map(entry => entry.id));
  const count = items.filter(id => visited.has(id)).length;
  const short = items.length === 2;
  const height = short ? 200 : 432;
  const path = short ? trail : trail + onward;
  function stamp(id) {
    const done = visited.has(id);
    const label = done ? '已打卡' : '打卡';
    return (
      <button
        className="ht-route-stamp"
        aria-label={places[id][0] + '，' + label}
        disabled={done}
        onClick={() => update({ foot: [{ id, checkedAt: Date.now() }, ...s.foot] })}
      >
        <svg viewBox="0 0 48 48" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
          {done ? (
            <>
              <path
                d="M5 24Q7 18 12 21L19 28Q28 14 42 7Q46 6 44 11Q31 24 23 40Q20 44 16 40Z"
                fill="currentColor" stroke="var(--stamp-edge)" strokeWidth="4" paintOrder="stroke"
              />
              <path d="M9 23L19 33Q27 20 39 11" fill="none" stroke="#72ca98" strokeWidth="2" />
              <path d="M14 4L16 10L22 12L16 14L14 20L12 14L6 12L12 10Z" fill="#f6b63f" stroke="var(--stamp-edge)" strokeWidth="1.5" />
            </>
          ) : (
            <>
              <circle cx="24" cy="24" r="20" fill="var(--base)" />
              <circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" strokeDasharray="3 4" strokeWidth="2" />
              <path d="M17 24H31M24 17V31" stroke="currentColor" strokeWidth="3" />
            </>
          )}
        </svg>
        {done && <span>{label}</span>}
      </button>
    );
  }
  return (
    <>
      <div className="ht-title">
        <h2>沿途看点</h2>
        <span className="ht-guide-progress" role="status" aria-label={`已打卡 ${count}/${items.length}`}>
          <CheckCircle weight="fill" aria-hidden="true" /> {count}/{items.length}
        </span>
        <button onClick={() => showList(!list)}>
          {list ? <><MapTrifold /> 游览图</> : <><ListBullets /> 站点列表</>}
        </button>
      </div>
      {list ? (
        <div className="ht-timeline">
          {items.map((key, i) => (
            <div key={key}>
              <small className="ht-stop-heading">第 0{i + 1} 站 {stamp(key)}</small>
              <Row title={places[key][0]} sub={places[key][1]} act={() => go(key)} />
            </div>
          ))}
        </div>
      ) : (
        <section className="ht-guide" aria-label={places[page][0] + '游览示意图'} style={{ aspectRatio: '360 / ' + height }}>
          <svg className="ht-riverside" viewBox={'0 0 360 ' + height} aria-hidden="true">
            <Landmarks />
            <Riverside />
            <path d={path} fill="none" stroke="var(--lane)" strokeWidth="7" />
            <path d={path} fill="none" stroke="var(--trail)" strokeWidth="2.6" strokeDasharray="5 6" strokeLinecap="round" />
          </svg>
          {items.map((key, i) => (
            <div
              key={key}
              className="ht-guide-stop"
              style={{ left: stops[i][0] / 360 * 100 + '%', top: stops[i][1] / height * 100 + '%' }}
            >
              <button className="ht-guide-place" aria-label={`第${i + 1}站，${places[key][0]}`} onClick={() => go(key)}>
                <svg viewBox="-56 -60 112 68" aria-hidden="true">
                  <ellipse rx="54" ry="7" fill="#454434" opacity=".15" />
                  <use href="#ht-grove" transform="translate(-42 -3) scale(.8)" />
                  <use href="#ht-grove" transform="translate(41 -4) scale(.68)" />
                  <use href={'#ht-' + key} />
                </svg>
                <span>{i + 1}</span>{shortNames[key] || places[key][0]}
              </button>
              {stamp(key)}
            </div>
          ))}
        </section>
      )}
    </>
  );
}
