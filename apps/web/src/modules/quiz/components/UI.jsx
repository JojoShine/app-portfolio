import PropTypes from 'prop-types';
import { CaretLeft, CaretRight, CaretDown, ArrowRight, Flag, Clock, Check, X, BookOpen, User, Trophy, CalendarBlank, Lightbulb, Flask, Bank, ShieldCheck, CrownSimple, ClipboardText, Circle, Star, WarningCircle } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { eventStatus } from '../utils/format';
import { resolveApiResourceUrl } from '../../../app/config/env';
import trophyArt from '../assets/sky-trophy.webp';
import explorerArt from '../assets/sky-explorer.webp';
import participantArt from '../assets/sky-participant.webp';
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
export function Icon({ name = 'flag' }) {
  const icons = { back: CaretLeft, chevron: CaretRight, down: CaretDown, arrow: ArrowRight, flag: Flag, clock: Clock, check: Check, close: X, book: BookOpen, user: User, trophy: Trophy, calendar: CalendarBlank, bulb: Lightbulb, science: Flask, culture: Bank, safety: ShieldCheck, crown: CrownSimple, clipboard: ClipboardText, circle: Circle, star: Star, notice: WarningCircle };
  const Component = icons[name] || Flag;
  return <Component size={24} weight="regular" aria-hidden="true" />;
}
Icon.propTypes = { name: PropTypes.string };
export function Header({ title, back = '/quiz', home = false }) {
  return <header className="q-header"><Link to={home ? '/' : back} aria-label={home ? '返回主页' : '返回'}><Icon name="back" /></Link><h1>{title}</h1>{home ? <Link className="q-my" to="/quiz/mine">我的参与</Link> : <span />}</header>;
}
Header.propTypes = { title: PropTypes.string.isRequired, back: PropTypes.string, home: PropTypes.bool };
export function Art({ type = 'city', hero = false, source }) {
  return source ? <img className={hero ? 'q-banner-art' : 'q-thumbnail'} src={resolveApiResourceUrl(source)} alt="" aria-hidden="true" loading={hero ? 'eager' : 'lazy'} data-theme={type} /> : null;
}
Art.propTypes = { type: PropTypes.string, hero: PropTypes.bool, source: PropTypes.string };
export function BannerTitle({ title, variant = 'detail' }) {
  const artwork = {
    '城市知识挑战': { detail: detailTitle, ranking: rankingTitle, review: reviewTitle }[variant],
    '生活科学知多少': scienceTitle,
    '传统文化趣味答题': cultureTitle,
    '安全知识小挑战': safetyTitle,
  }[title];
  return <h2 className={artwork ? 'q-banner-lettering' : undefined}>{artwork ? <><span className="q-sr-only">{title}</span><img src={artwork} width={variant === 'ranking' ? 482 : variant === 'review' ? 510 : 516} height={variant === 'ranking' ? 100 : 120} alt="" aria-hidden="true" /></> : title}</h2>;
}
BannerTitle.propTypes = { title: PropTypes.string.isRequired, variant: PropTypes.oneOf(['detail', 'ranking', 'review']) };
export function Hero({ event, recommended = false }) {
  // 确认稿中的短宣传语仅替换原始演示文案，不覆盖管理员自定义介绍。
  const descriptions = { '探索身边的知识，发现城市的精彩': '发现身边的城市知识', '生活里的小发现，藏着有趣的大知识': '发现生活中的科学小知识', '走近文化之美，寻找时光中的智慧': '感受中华文化的深厚底蕴', '把安全记在心里，让生活更安心': '学习安全常识，守护美好生活' };
  const badge = <span className={`q-badge q-status-${eventStatus(event) === '进行中' ? 'active' : eventStatus(event) === '未开始' ? 'upcoming' : 'ended'}`}>{eventStatus(event)}</span>;
  return <section className={`q-hero${recommended ? ' is-featured' : ''}`}><Art type={event.type} hero source={recommended ? event.thumbnailUrl : event.imageUrl} /><div className="q-hero-copy">{recommended ? <h2>{event.title}</h2> : <BannerTitle title={event.title} />}{!recommended && badge}{recommended ? <p>{event.count}道题 · {event.minutes}分钟</p> : <p>{descriptions[event.description] || event.description}</p>}{recommended && badge}</div></section>;
}
Hero.propTypes = { event: PropTypes.object.isRequired, recommended: PropTypes.bool };
export function Facts({ event, participation = false }) {
  const topics = { city: '涵盖城市文化、历史、地理等', science: '发现生活中的科学常识', culture: '了解传统文化与历史', safety: '学习日常安全知识' };
  return <div className="q-highlights"><div><div className="q-fact-value"><img src={questionsIcon} alt="" aria-hidden="true" /><span><strong>{event.count}</strong> 道题</span></div><p>{topics[event.type] || '按活动题目设置'}</p></div><div><div className="q-fact-value"><img src={clockIcon} alt="" aria-hidden="true" /><span><strong>{event.minutes}</strong> 分钟</span></div><p>限时完成</p></div><div><div className="q-fact-value"><img src={trophyIcon} alt="" aria-hidden="true" /><span>{participation ? <>每人限<strong>1</strong>次</> : <>满分<strong>100</strong>分</>}</span></div><p>{participation ? '珍惜每次答题机会' : event.type === 'city' ? '检验你的城市知识储备' : '检验你的知识储备'}</p></div></div>;
}
Facts.propTypes = { event: PropTypes.object.isRequired, participation: PropTypes.bool };
export function Decoration({ kind = 'trophy', className = '' }) {
  const images = { trophy: trophyArt, clipboard: participantArt, review: bookArt, flask: bookArt, explanation: bookArt, explorer: explorerArt, participant: participantArt };
  return <img className={`q-decoration ${className}`} src={images[kind]} alt="" aria-hidden="true" />;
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
  return <Link className="q-activity-card" to={`/quiz/activities/${event.id}`}><Art type={event.type} source={event.thumbnailUrl} /><div className="q-activity-copy"><h3>{event.title}</h3><p className="q-activity-facts">{event.count}道题 · {event.minutes}分钟</p><span className={`q-badge q-status-${status === '进行中' ? 'active' : status === '未开始' ? 'upcoming' : 'ended'}`}>{status}</span><p className="q-activity-description">{descriptions[event.description] || event.description}</p></div><span className="q-chevron"><Icon name="chevron" /></span></Link>;
}
ActivityCard.propTypes = { event: PropTypes.object.isRequired };
export function Empty({ text = '暂时没有记录' }) { return <div className="q-empty"><Decoration kind="clipboard" /><p>{text}</p><Link to="/quiz">发现更多活动 <Icon name="chevron" /></Link></div>; }
Empty.propTypes = { text: PropTypes.string };
export function Filters({ items, value, onChange }) { return <div className="q-filters" role="group" aria-label="筛选">{items.map(item => <button key={item} aria-pressed={item === value} className={item === value ? 'selected' : ''} onClick={() => onChange(item)}>{item}</button>)}</div>; }
Filters.propTypes = { items: PropTypes.array.isRequired, value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired };
