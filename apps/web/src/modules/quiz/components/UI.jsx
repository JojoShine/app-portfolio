import AppImage from '../../../shared/components/AppImage';
import PropTypes from 'prop-types';
import { CaretLeft, CaretRight, CaretDown, ArrowRight, Flag, Clock, Check, X, BookOpen, User, Trophy, CalendarBlank, Lightbulb, Flask, Bank, ShieldCheck, CrownSimple, ClipboardText, Circle, Star, WarningCircle } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { eventStatus } from '../utils/format';
import { artworkUrl } from '../../../shared/utils/image';
import bookArt from '../assets/sky-book.webp';
import questionsIcon from '../assets/detail-icon-questions-approved.webp';
import clockIcon from '../assets/detail-icon-clock-approved.webp';
import trophyIcon from '../assets/detail-icon-trophy-approved.webp';
import detailTitle from '../assets/detail-title-approved.webp';
import rankingTitle from '../assets/ranking-title-approved.webp';
import reviewTitle from '../assets/review-title-approved.webp';
import scienceTitle from '../assets/science-title-approved.webp';
import cultureTitle from '../assets/culture-title-approved.webp';
import safetyTitle from '../assets/safety-title-approved.webp';

const explorerArt = artworkUrl('quiz-sky-explorer');
const participantArt = artworkUrl('quiz-sky-participant');
const trophyArt = artworkUrl('quiz-sky-trophy');

export function Icon({ name = 'flag' }) {
  const icons = { back: CaretLeft, chevron: CaretRight, down: CaretDown, arrow: ArrowRight, flag: Flag, clock: Clock, check: Check, close: X, book: BookOpen, user: User, trophy: Trophy, calendar: CalendarBlank, bulb: Lightbulb, science: Flask, culture: Bank, safety: ShieldCheck, crown: CrownSimple, clipboard: ClipboardText, circle: Circle, star: Star, notice: WarningCircle };
  const Component = icons[name] || Flag;
  return <Component size={24} weight="regular" aria-hidden="true" />;
}
Icon.propTypes = { name: PropTypes.string };
export function Header({ title, back = '/quiz', home = false }) {
  return <header className="q-header">{home ? <span /> : <Link to={back} aria-label="返回"><Icon name="back" /></Link>}<h1>{title}</h1>{home ? <Link className="q-my" to="/quiz/mine">我的参与</Link> : <span />}</header>;
}
Header.propTypes = { title: PropTypes.string.isRequired, back: PropTypes.string, home: PropTypes.bool };
export function Art({ type = 'city', hero = false, source }) {
  return source ? <AppImage className={hero ? 'q-banner-art' : 'q-thumbnail'} src={source} alt="" aria-hidden="true" loading={hero ? 'eager' : 'lazy'} data-theme={type} /> : null;
}
Art.propTypes = { type: PropTypes.string, hero: PropTypes.bool, source: PropTypes.string };
export function BannerTitle({ title, variant = 'detail' }) {
  const artwork = {
    '城市知识挑战': { detail: detailTitle, ranking: rankingTitle, review: reviewTitle }[variant],
    '生活科学知多少': scienceTitle,
    '传统文化趣味答题': cultureTitle,
    '安全知识小挑战': safetyTitle,
  }[title];
  return <h2 className={artwork ? 'q-banner-lettering' : undefined}>{artwork ? <><span className="q-sr-only">{title}</span><AppImage src={artwork} width={variant === 'ranking' ? 482 : variant === 'review' ? 510 : 516} height={variant === 'ranking' ? 100 : 120} alt="" aria-hidden="true" /></> : title}</h2>;
}
BannerTitle.propTypes = { title: PropTypes.string.isRequired, variant: PropTypes.oneOf(['detail', 'ranking', 'review']) };
export function Hero({ event, recommended = false }) {
  // 确认稿中的短宣传语仅替换原始演示文案，不覆盖管理员自定义介绍。
  const descriptions = { '探索身边的知识，发现城市的精彩': '发现身边的城市知识', '生活里的小发现，藏着有趣的大知识': '发现生活中的科学小知识', '走近文化之美，寻找时光中的智慧': '感受中华文化的深厚底蕴', '把安全记在心里，让生活更安心': '学习安全常识，守护美好生活' };
  const status = eventStatus(event);
  const badge = <span className={`q-badge q-status-${status === '进行中' ? 'active' : status === '未开始' ? 'upcoming' : 'ended'}`}>{status}</span>;
  return <section className={`q-hero${recommended ? ' is-featured' : ''}`}><Art type={event.type} hero source={recommended ? event.thumbnailUrl : event.imageUrl} /><div className="q-hero-copy">{recommended ? <h2>{event.title}</h2> : <BannerTitle title={event.title} />}{!recommended && badge}{recommended ? <p>{event.count}道题 · {event.minutes}分钟</p> : <p>{descriptions[event.description] || event.description}</p>}{recommended && badge}</div></section>;
}
Hero.propTypes = { event: PropTypes.object.isRequired, recommended: PropTypes.bool };
export function Facts({ event, participation = false }) {
  return <dl className="q-highlights">
    <div>
      <dt><AppImage src={questionsIcon} alt="" />题目数量</dt>
      <dd><strong>{event.count}</strong>道题</dd>
    </div>
    <div>
      <dt><AppImage src={clockIcon} alt="" />答题时间</dt>
      <dd><strong>{event.minutes}</strong>分钟</dd>
    </div>
    <div>
      <dt><AppImage src={trophyIcon} alt="" />{participation ? '每人限答' : '活动满分'}</dt>
      <dd><strong>{participation ? 1 : 100}</strong>{participation ? '次' : '分'}</dd>
    </div>
  </dl>;
}
Facts.propTypes = { event: PropTypes.object.isRequired, participation: PropTypes.bool };
export function Decoration({ kind = 'trophy', className = '' }) {
  const images = { trophy: trophyArt, clipboard: participantArt, review: bookArt, flask: bookArt, explanation: bookArt, explorer: explorerArt, participant: participantArt };
  return <AppImage className={`q-decoration ${className}`} src={images[kind]} alt="" aria-hidden="true" />;
}
Decoration.propTypes = { kind: PropTypes.oneOf(['trophy', 'clipboard', 'review', 'flask', 'explanation', 'explorer', 'participant']), className: PropTypes.string };
export function Stats({ items }) {
  return <div className="q-stats">{items.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>;
}
Stats.propTypes = { items: PropTypes.array.isRequired };
export function Rules({ items }) {
  return <ol className="q-rules">{items.map((text, i) => <li key={text}><span>{i + 1}</span><p>{text}</p></li>)}</ol>;
}
Rules.propTypes = { items: PropTypes.array.isRequired };
export function ActivityCard({ event }) {
  const status = eventStatus(event);
  const descriptions = { '生活里的小发现，藏着有趣的大知识': '从身边的现象，发现科学的奥秘', '走近文化之美，寻找时光中的智慧': '感受中华文化的深厚底蕴', '把安全记在心里，让生活更安心': '学习安全常识，守护美好生活' };
  return <Link className="q-activity-card" to={`/quiz/activities/${event.id}`}><Art type={event.type} source={event.thumbnailUrl} /><div className="q-activity-copy"><h3>{event.title}</h3><p className="q-activity-facts">{event.count}道题 · {event.minutes}分钟</p><span className={`q-badge q-status-${status === '进行中' ? 'active' : status === '未开始' ? 'upcoming' : 'ended'}`}>{status}</span><p className="q-activity-description">{descriptions[event.description] || event.description}</p></div></Link>;
}
ActivityCard.propTypes = { event: PropTypes.object.isRequired };
export function Empty({ text = '暂时没有记录' }) { return <div className="q-empty"><Decoration kind="clipboard" /><p>{text}</p><Link to="/quiz">发现更多活动 <Icon name="chevron" /></Link></div>; }
Empty.propTypes = { text: PropTypes.string };
export function Filters({ items, value, onChange }) { return <div className="q-filters" role="group" aria-label="筛选">{items.map(item => <button key={item} aria-pressed={item === value} className={item === value ? 'selected' : ''} onClick={() => onChange(item)}>{item}</button>)}</div>; }
Filters.propTypes = { items: PropTypes.array.isRequired, value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired };
