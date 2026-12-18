import AppImage from '../../shared/components/AppImage';
import { useState } from 'react';
import P from 'prop-types';
import {
  CaretRight,
  CaretDown,
  ArrowUpRight,
  Phone,
  MapPin,
  NavigationArrow,
  Clock,
  Copy,
  CalendarBlank,
  User,
  Users,
  CellSignalHigh,
  FileText,
  Ticket,
  Infinity as Unlimited,
  Play,
} from '@phosphor-icons/react';
import { art, copy, useDance } from './context';
import {
  coaches,
  courses,
  today,
  add,
  group,
  available,
  capacity,
  booked,
  status,
  range,
  address,
  area,
  venue,
  dateText,
} from './model';
import { Actions, Heading, Row, Tabs, Week, Picker, CourseTime, StudioMark } from './Shared';
import film from './assets/tour.mp4';

const styles = ['全部舞种', 'Hip Hop', 'Jazz', 'Urban', 'Popping', 'Locking'];
const filters = [
  ['全部课程', '可预约', '可候补', '暂停预约', '已结束'],
  styles,
  ['全部时段', '上午  08:00 – 12:00', '下午  12:00 – 18:00', '晚上  18:00 – 22:00'],
  ['全部教练', 'LIN', 'KIKI'],
];
const filterNames = ['课程状态', '选择舞种', '选择时段', '选择教练'];

function ClassRow({ lesson: b, mode }) {
  const { data, go } = useDance();
  const course = courses[b.index],
    r = booked(data, b),
    state = available(b);
  const list = mode === 'list';
  const open = !r && state === '可预约';
  const wait = !r && state === '可候补';
  const quickBook = list && (open || wait);
  const label = r ? status(r) : open ? '预约' : wait ? '候补' : state;
  const path = b.index + '/' + b.date;
  const details = () => go(r ? 'record/' + r.id : 'course/' + path);
  const action = open ? 'ad-btn' : wait ? 'ad-btn ad-outline' : r ? 'ad-red' : 'ad-muted';
  const row = (
    <button className="ad-class" onClick={details}>
      <CourseTime item={b} dated={mode === 'coach'} />
      {list && <AppImage className="ad-course-photo" src={art(course.image)} alt="" />}
      <div className="ad-class-info">
        {list && <small>{course.style}</small>}
        <b>{course.title}</b>
        <p>
          {coaches[b.coach].name} · {list ? course.level : '60分钟'}
        </p>
      </div>
      {!quickBook && <span className={action}>{label}</span>}
    </button>
  );
  if (!quickBook) return row;
  const count = capacity(b, r);
  const availability = open ? '余 ' + (count.total - count.used) + ' 位' : '已满';
  return (
    <div className="ad-bookable">
      {row}
      <button
        className="ad-book-action"
        aria-label={label + course.title + '，' + availability}
        onClick={() => go((open ? 'confirm/' : 'wait/') + path)}
      >
        <span className={action}>{label}</span>
        <small>{availability}</small>
      </button>
    </div>
  );
}
ClassRow.propTypes = { lesson: P.object, mode: P.string };

export function Home() {
  const { go, setMenu } = useDance();
  return (
    <>
      <button className="ad-bleed ad-cover" onClick={() => go('film')}>
        <AppImage src={art('studio')} alt="" loading="eager" />
        <span>
          <Play weight="fill" />
          舞房短片
        </span>
      </button>
      <div className="ad-between ad-venue-links">
        <button className="ad-location" aria-label={`到舞房，${address}`} onClick={() => go('map')}>
          <MapPin weight="fill" />
          <span className="ad-address">
            {venue.park} {venue.room}
            <small>{area}</small>
          </span>
          <CaretRight weight="bold" />
        </button>
        <button className="ad-contact" onClick={() => setMenu('联系舞房')}>
          <Phone weight="fill" />
          联系舞房
        </button>
      </div>
      <Heading title="今日课程" action="完整课表" onClick={() => go('schedule')} />
      {[0, 1].map((i) => (
        <ClassRow key={i} lesson={group(today, i)} />
      ))}
      <Heading title="教练团队" action="全部教练" onClick={() => go('coaches')} />
      <div className="ad-team">
        {coaches.map((coach, i) => (
          <button key={coach.name} onClick={() => go('coach/' + i)}>
            <span className="ad-portrait">
              <AppImage src={art(coach.img)} alt="" />
              <span className="ad-between">
                <b>{coach.name}</b>
                <ArrowUpRight weight="bold" />
              </span>
            </span>
            <b>{coach.styles.join(' · ')}</b>
            <small>{coach.bio}</small>
          </button>
        ))}
      </div>
      <section className="ad-members">
        <button className="ad-full ad-heading ad-between" aria-label="购买会员卡" onClick={() => go('membership')}>
          <h2>找到你的上课节奏</h2>
          <span className="ad-inline">购买会员卡<CaretRight weight="bold" /></span>
        </button>
        <div>
          <button onClick={() => go('membership?type=limited')}>
            <Ticket />
            <span>
              <b>按次使用</b>每节扣 1 次
            </span>
          </button>
          <button onClick={() => go('membership?type=unlimited')}>
            <Unlimited />
            <span>
              <b>不限次数</b>自由约课
            </span>
          </button>
        </div>
      </section>
      <section className="ad-practice">
        <Heading title="场地租赁" action="查看空闲场地" onClick={() => go('rent')} />
        <p>跳舞，也在这里相遇。</p>
        <button onClick={() => go('rent')}>
          <AppImage src={art('roomA')} loading="lazy" alt="查看舞房与租赁时段" />
        </button>
      </section>
      <footer className="ad-signature ad-bleed">
        <StudioMark />
        <span>KEEP DANCING</span>
      </footer>
    </>
  );
}

export function Studio() {
  const { page } = useDance();
  const [route, showRoute] = useState(false);
  if (page === 'film')
    return (
      <div className="ad-film ad-bleed">
        <video
          controls
          playsInline
          preload="metadata"
          poster={art('poster')}
          aria-label={'走进' + venue.name}
          src={film}
        />
      </div>
    );
  return (
    <>
      <div className="ad-bleed ad-map">
        <svg viewBox="0 0 390 214" aria-hidden="true">
          <path fill="#d1e1c4" d="M0 0h60v214H0zM303 0h87v214h-40V55h-47zM100 150h178v45H100z" />
          <path fill="none" stroke="white" strokeWidth="16" d="M61 0v214M0 172h390M303 0v214" />
          <path fill="none" stroke="white" strokeWidth="8" d="M0 34h390M113 172v-48h190M191 124V34" />
          <path fill="#d4cbc2" d="M88 52h82v50H88zM216 52h66v50h-66zM321 63h70v64h-70zM0 62h38v80H0z" />
          <path fill="#e7b6af" d="M216 52h66v50h-66z" />
          {route && <path className="ad-route" d="M61 172h52v-48h136v-27" />}
          <circle cx="61" cy="172" r="6" stroke="white" strokeWidth="3" fill="#25201d" />
          <circle cx="249" cy="97" r="8" stroke="white" strokeWidth="3" fill="currentColor" />
        </svg>
        <b>{venue.name}</b>
        <span>园区南门</span>
        <small>虚构场馆 · 路线示意</small>
      </div>
      <Row
        icon={MapPin}
        label={
          <span className="ad-address">
            <small>{area}</small>
            {venue.park} {venue.room}
          </span>
        }
      >
        <button className="ad-inline" onClick={() => copy(address)}>
          <Copy />
          复制
        </button>
      </Row>
      <Row icon={Clock} label="开放时间">
        10:00 – 22:00
      </Row>
      <section className="ad-directions">
        <h2>到店指引</h2>
        <p>从{venue.park}南门进入，右转到 2 栋。</p>
        <p>乘电梯至 5 楼，右转即到 501 室。</p>
        <div>
          <AppImage src={art('door')} alt="演示园区 2 栋入口" />
          <AppImage src={art('lobby')} alt="舞蹈工作室前台" />
        </div>
      </section>
      <Actions>
        <button aria-pressed={route} onClick={() => showRoute(!route)}>
          <NavigationArrow />
          {route ? '收起演示路线' : '查看演示路线'}
        </button>
      </Actions>
    </>
  );
}

export function Schedule() {
  const { go, id } = useDance();
  const priv = id === 'private' ? 1 : 0;
  const tab = (i) => go(i ? 'schedule/private' : 'schedule', true);
  const [date, setDate] = useState(today);
  const [selected, select] = useState([0, 0, 0, 0]);
  const [which, open] = useState(null);
  const [course, style, period, coach] = selected;
  const groupList = courses
    .map((_, i) => group(date, i))
    .filter(
      (b) =>
        (!course || available(b) === filters[0][course]) &&
        (!style || courses[b.index].style === styles[style]) &&
        (!period || period === (b.hour < 12 ? 1 : b.hour < 18 ? 2 : 3)),
    );
  const lessons = coaches.filter(
    (c, i) => (!style || c.styles.includes(styles[style])) && (!coach || coach === i + 1),
  );
  return (
    <>
      <Tabs list={['团课', '私教']} value={priv} set={tab} />
      {!priv && <Week value={date} set={setDate} />}
      <div className="ad-filters">
        {(priv ? [1, 3] : [0, 1, 2]).map((i) => (
          <button key={i} className={selected[i] ? 'ad-red' : ''} onClick={() => open(i)}>
            {filters[i][selected[i]].split('  ')[0]}
            <CaretDown weight="bold" />
          </button>
        ))}
      </div>
      {which !== null && (
        <Picker
          name={filterNames[which]}
          items={
            which === 3
              ? filters[3].map((s, i) =>
                  i ? (
                    <span key={s} className="ad-inline">
                      <AppImage className="ad-avatar" src={art(coaches[i - 1].img)} alt="" />
                      {s} {coaches[i - 1].title}私教
                    </span>
                  ) : (
                    s
                  ),
                )
              : filters[which]
          }
          grid={which === 1}
          reset={which !== 3}
          value={selected[which]}
          select={(n) => select(selected.map((v, i) => (i === which ? n : v)))}
          close={() => open(null)}
        />
      )}
      <Heading
        title={priv ? '私教课程' : date === today ? '今日课表' : '当日课表'}
        action={<small>{priv ? lessons.length + '位教练' : groupList.length + '节课程'}</small>}
      />
      {!priv
        ? groupList.map((b) => <ClassRow key={b.index} lesson={b} mode="list" />)
        : lessons.map((c) => {
            const i = coaches.indexOf(c);
            return (
              <div className="ad-lesson" key={c.name}>
                <button onClick={() => go('lesson/' + i)}>
                  <AppImage src={art(c.img)} alt={c.name} />
                </button>
                <div>
                  <button onClick={() => go('lesson/' + i)}>
                    <h2>{c.name}</h2>
                    <b>{c.title}私教</b>
                    <p>一对一 · 60分钟</p>
                  </button>
                  <div className="ad-between">
                    <span>
                      <strong>¥350</strong> / 节
                    </span>
                    <button className="ad-btn" onClick={() => go('slots/' + i)}>
                      选择时间
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
      {!(priv ? lessons : groupList).length && (
        <div className="ad-empty">
          暂无符合条件的课程<button onClick={() => select([0, 0, 0, 0])}>清除筛选</button>
        </div>
      )}
      {!!priv && (
        <p className="ad-hint ad-inline">
          <Clock />
          选择时间后，需教练确认。
        </p>
      )}
    </>
  );
}

export function Coaches() {
  const { page, id, go } = useDance();
  const [style, set] = useState(0);
  const [show, open] = useState(false);
  if (page === 'coaches')
    return (
      <>
        <button className="ad-filter" onClick={() => open(true)}>
          {styles[style]} <CaretDown />
        </button>
        {show && (
          <Picker
            name="选择舞种"
            grid
            reset
            items={styles}
            value={style}
            select={set}
            close={() => open(false)}
          />
        )}
        {coaches.map((c, i) =>
          !style || c.styles.includes(styles[style]) ? (
            <button className="ad-coach" key={i} onClick={() => go('coach/' + i)}>
              <div className="ad-portrait">
                <AppImage src={art(c.img)} alt="" />
                <span className="ad-between">
                  <b>{c.name}</b>
                  <span className="ad-inline">查看主页 <ArrowUpRight weight="bold" /></span>
                </span>
              </div>
              <b>{c.styles.join(' · ')} ｜ {c.title}</b>
              <p>{c.intro}</p>
            </button>
          ) : null,
        )}
        {style > 3 && <p className="ad-empty">暂无该舞种教练</p>}
      </>
    );
  const i = Number(id) || 0,
    c = coaches[i];
  return (
    <>
      <AppImage className="ad-bleed ad-coach-photo" src={art(c.img)} alt={c.name} />
      <div className="ad-between ad-coach-title">
        <h1>{c.name}</h1>
        <b>{c.styles.join(' · ')}</b>
      </div>
      <p className="ad-copy">{c.intro}</p>
      <Heading title="近期团课" />
      {[today, add(today, i ? 4 : 3)].map((d) => (
        <ClassRow key={d} lesson={group(d, i)} mode="coach" />
      ))}
      <Actions>
        <button onClick={() => go('lesson/' + i)}>预约私教</button>
      </Actions>
    </>
  );
}

export function Lesson() {
  const { id, go } = useDance(),
    c = coaches[id];
  return (
    <>
      <AppImage className="ad-bleed ad-lesson-photo" src={art(id === '0' ? 'lesson' : 'kiki')} alt={c.name} />
      <Heading
        title={c.title + '私教'}
        action={
          <span>
            <strong>¥350</strong> / 节
          </span>
        }
      />
      <div className="ad-between ad-features">
        <span>
          <User />
          一对一
        </span>
        <span>
          <Clock />
          60分钟
        </span>
        <span>
          <CellSignalHigh />
          {id === '0' ? '适合零基础' : '适合进阶'}
        </span>
      </div>
      <Row label="授课教练" onClick={() => go('coach/' + id)}>
        {c.name}
      </Row>
      <h3>课程内容</h3>
      <p className="ad-copy">
        {id === '0'
          ? '以基础律动为核心，提升节奏感、身体控制与舞感表达。根据学员情况定制训练，建立扎实的律动基础与个人状态。'
          : c.intro}
      </p>
      <h3 className="ad-inline">
        <FileText />
        预约须知
      </h3>
      <ul>
        <li>请提前预约，教练确认后再支付。</li>
        <li>请穿着舒适的运动服与室内舞鞋，自备饮用水。</li>
        <li>课程开始前 10 分钟到场热身。</li>
      </ul>
      <Actions>
        <button onClick={() => go('slots/' + id)}>选择时间</button>
      </Actions>
    </>
  );
}

export function Course() {
  const { id, arg, data, go } = useDance();
  const b = group(arg, Number(id)),
    c = courses[id],
    coach = coaches[c.coach],
    r = booked(data, b);
  const state = available(b),
    full = state === '可候补';
  const count = capacity(b, r);
  return (
    <>
      <AppImage className="ad-bleed ad-coach-photo" src={art(c.image)} alt={c.title} />
      <Heading
        title={c.title}
        action={
          <span>
            <strong>{count.used}</strong>/{count.total}人 {full ? '已满' : ''}
          </span>
        }
      />
      <p className="ad-copy">
        {c.style} · {c.level}
      </p>
      <Row icon={CalendarBlank} label={arg.slice(0, 4) + '年' + dateText(arg)} />
      <Row icon={Clock} label={range(b) + '（60 分钟）'} />
      <Row icon={MapPin} label="A 教室" />
      <Row icon={User} label="教练" onClick={() => go('coach/' + c.coach)}>
        <span className="ad-inline">
          <AppImage src={art(coach.img)} className="ad-avatar" alt="" />
          {coach.name}
        </span>
      </Row>
      <Heading title="课程介绍" />
      <p className="ad-copy">{c.intro}</p>
      {full && (
        <div className="ad-notice">
          <Users />
          前面已有 1 人候补
        </div>
      )}
      <Actions>
        {!full && (
          <span>
            <strong>1 次</strong> / 节
          </span>
        )}
        <button
          disabled={!r && !['可预约', '可候补'].includes(state)}
          onClick={() => go(r ? 'record/' + r.id : (full ? 'wait/' : 'confirm/') + id + '/' + arg)}
        >
          {r ? '查看预约' : full ? '加入候补' : state === '可预约' ? '立即预约' : state}
        </button>
      </Actions>
    </>
  );
}
