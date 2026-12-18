import AppImage from '../../../shared/components/AppImage';
import { artworkUrl } from '../../../shared/utils/image';
import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuiz } from '../components/QuizContext';
import { Header, Hero, Facts, Icon, ActivityCard, Rules, Empty, Filters } from '../components/UI';
import { eventStatus } from '../utils/format';
import { startChallenge } from '../services/participation.service';
import independentArt from '../assets/detail-rule-independent-approved.webp';
import onceArt from '../assets/detail-rule-once-approved.webp';
import optionsArt from '../assets/detail-rule-options-approved.webp';
import calendarIcon from '../assets/detail-icon-calendar-approved.webp';
import rulesIcon from '../assets/detail-icon-rules-approved.webp';
import noticeIcon from '../assets/detail-icon-notice-approved.webp';

const homeMasthead = artworkUrl('quiz-home-masthead');
const homePoster = artworkUrl('quiz-home-poster');

const participationRules = [
  ['独立完成挑战', '退出页面后计时仍会继续。', independentArt],
  ['每人限答 1 次', '可在限时内返回继续答题。', onceArt],
  ['按题型作答', '单选、判断即选即判，多选需确认后提交。', optionsArt],
];
export function HomePage() {
  const { data } = useQuiz();
  const [filter, setFilter] = useState('全部');
  const featured = data.events[0];
  const list = data.events.filter(e => e !== featured && (filter === '全部' || eventStatus(e) === filter));
  const attempt = featured?.attempt;
  const destination = attempt ? (attempt.status === 'completed' ? '/result' : '/answer') : '';
  return <div className="q-home-shell">
    <section className="q-home-masthead" aria-labelledby="quiz-home-poster-heading">
      <AppImage className="q-home-masthead-art" src={homeMasthead} width={853} height={508} alt="生活里的小发现，藏着有趣的大知识" {...{ fetchpriority: 'high' }} loading="eager" />
      <Header title="趣味答题" home />
      <h2 id="quiz-home-poster-heading" className="q-sr-only">一起发现知识的乐趣</h2>
      <AppImage className="q-home-poster-art" src={homePoster} width={853} height={412} alt="" aria-hidden="true" loading="lazy" decoding="async" />
    </section>
    <main className="q-content q-home">
      {featured && <section className="q-feature">
        <Hero event={featured} recommended />
        <Link className="q-button" to={`/quiz/activities/${featured.id}${destination}`}>
          {attempt ? (attempt.status === 'completed' ? '查看结果' : '继续答题') : '查看活动'} <Icon name="arrow" />
        </Link>
      </section>}
      <section className="q-browse"><div className="q-section-title"><h2>发现活动</h2></div><Filters items={['全部', '进行中', '未开始', '已结束']} value={filter} onChange={setFilter} /><div className="q-list">{list.map(e => <ActivityCard key={e.id} event={e} />)}{!list.length && <p role="status" className="q-empty">{filter === '全部' ? '暂无更多活动' : `暂无${filter}的活动`}</p>}</div></section>
    </main>
  </div>;
}
export function ActivityPage() {
  const { id } = useParams(), { data, update } = useQuiz();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const event = data.events.find(e => e.id === id);
  const actionRef = useRef(null);
  const [actionHeight, setActionHeight] = useState(0);
  useLayoutEffect(() => {
    const footer = actionRef.current;
    if (!footer) return undefined;
    const measure = () => setActionHeight(footer.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(footer);
    return () => observer.disconnect();
  }, [event?.id]);
  if (!event) return <><Header title="活动详情" /><Empty text="活动不存在" /></>;
  const status = eventStatus(event), a = event.attempt;
  const start = async () => {
    if (a?.status === 'completed') {
      navigate(`/quiz/activities/${id}/result`);
      return;
    }
    setBusy(true); setError('');
    try { const next = await startChallenge(id); update(next); navigate(`/quiz/activities/${id}/${next.attempt.status === 'completed' ? 'result' : 'answer'}`); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const activityDate = value => new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(value).replaceAll('/', '.');
  return <div className="q-detail-shell" style={{ '--q-action-height': actionHeight ? `${actionHeight}px` : undefined }}>
    <div className="q-detail-masthead"><Header title="活动详情" /><Hero event={event} /></div>
    <main className={`q-content q-activity-detail${error ? ' has-error' : ''}`}>
      <Facts event={event} />
      <section className="q-time-row">
        <h2><AppImage src={calendarIcon} alt="" aria-hidden="true" />活动时间</h2>
        <Link to={`/quiz/activities/${id}/ranking`}>查看排行榜<Icon name="chevron" /></Link>
        <p>{activityDate(event.start)} — {activityDate(event.end)}</p>
      </section>
      <section className="q-section q-detail-participation"><h2>参与方式</h2><ol className="q-detail-rule-list">{participationRules.map(([title, description, image], index) => <li key={title}><span className="q-detail-rule-number">{index + 1}</span><div><h3>{title}</h3><p>{description}</p></div><AppImage src={image} alt="" aria-hidden="true" /></li>)}</ol></section>
      <section className="q-section q-detail-rules"><details className="q-more-rules"><summary><AppImage src={rulesIcon} alt="" aria-hidden="true" /><span><strong>计分规则</strong><small>满分 100 分，答错不扣分。</small></span><Icon name="down" /></summary><Rules items={['答对自动下一题，答错查看反馈后继续', '多选需全部选对才得分，判定后不能修改', '完成后查看得分、用时和答案回顾']} /></details><p className="q-notice"><AppImage src={noticeIcon} alt="" aria-hidden="true" />倒计时或活动结束时自动交卷。</p></section>
    </main>
    <footer className="q-activity-action" ref={actionRef}><p className="q-notice">{a ? a.status === 'completed' ? '本次挑战已完成，看看你的收获' : '倒计时仍在继续，请及时完成' : status === '进行中' ? '开始后计时，每人限答 1 次' : status === '未开始' ? '活动还未开始，届时再来挑战' : '活动已结束，期待下次相遇'}</p>{error && <p role="alert" className="q-error">{error}</p>}<button className="q-button" disabled={busy || (!a && status !== '进行中')} onClick={start}>{busy ? '正在准备…' : a ? a.status === 'completed' ? '查看结果' : '继续答题' : status === '进行中' ? '开始答题' : status}<Icon name="arrow" /></button></footer>
  </div>;
}
