import AppImage from '../../../shared/components/AppImage';
import { artworkUrl } from '../../../shared/utils/image';
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useParams } from 'react-router-dom';
import { useQuiz } from '../components/QuizContext';
import { Header, Icon, Art, Decoration, Empty, Filters, Stats, BannerTitle } from '../components/UI';
import { duration, eventStatus, typeName } from '../utils/format';
import resultCorrectIcon from '../assets/result-icon-correct-approved.webp';
import resultTimeIcon from '../assets/result-icon-time-approved.webp';
import resultRankIcon from '../assets/result-icon-rank-approved.webp';
import resultCompletedIcon from '../assets/result-icon-completed-approved.webp';
import resultStatusIcon from '../assets/result-icon-status-approved.webp';
import resultReviewIcon from '../assets/result-icon-review-approved.webp';
import resultScoreRays from '../assets/result-score-rays-approved.webp';
import firstCrown from '../assets/ranking-crown-1-approved.webp';
import secondCrown from '../assets/ranking-crown-2-approved.webp';
import thirdCrown from '../assets/ranking-crown-3-approved.webp';
import mineClipboard from '../assets/clipboard-approved.webp';
import resultTitle from '../assets/result-title-approved.webp';

const mineMasthead = artworkUrl('quiz-mine-masthead');
const rankingMasthead = artworkUrl('quiz-ranking-masthead');
const resultMasthead = artworkUrl('quiz-result-masthead');
const reviewMasthead = artworkUrl('quiz-review-masthead');

const rankingCrowns = { 1: firstCrown, 2: secondCrown, 3: thirdCrown };

const completedTime = value => new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(value).replaceAll('/', '.');

export function ResultPage() {
  const { id } = useParams(), { data } = useQuiz();
  const e = data.events.find(event => event.id === id), a = e?.attempt;
  if (!a || a.status !== 'completed') return <><Header title="挑战结果" /><Empty text="完成挑战后即可查看结果" /></>;
  return <div className="q-result-shell"><div className="q-result-masthead">
    <Header title="挑战结果" />
    <AppImage src={resultMasthead} width={853} height={530} alt="" aria-hidden="true" loading="eager" /><div className="q-result-heading"><div><span className="q-result-event">{e.title}</span><h2 className="q-banner-lettering"><span className="q-sr-only">挑战完成</span><AppImage src={resultTitle} width={435} height={133} alt="" aria-hidden="true" /></h2><p>{a.reason === 'timeout' ? '时间到，已自动交卷' : a.correctCount === e.count ? '全部答对，满分达成！' : `已作答 ${a.answers.length} 道题`}</p></div></div></div>
    <main className="q-content q-result">
      <section className="q-result-intro">
        <div className="q-result-scoreboard"><div><p>本次得分</p><div className="q-score-number">{a.score}<small>分</small><AppImage src={resultScoreRays} alt="" aria-hidden="true" /></div><p>满分100分</p></div></div>
        <div className="q-result-stats"><span><span><AppImage src={resultCorrectIcon} alt="" aria-hidden="true" />答对题数</span><strong>{a.correctCount}<small> / {e.count}</small></strong></span><span><span><AppImage src={resultTimeIcon} alt="" aria-hidden="true" />用时</span><strong>{duration(Math.ceil((a.finishedAt - a.startedAt) / 1000))}</strong></span><span><span><AppImage src={resultRankIcon} alt="" aria-hidden="true" />当前排名</span><strong>第{a.rank}名</strong></span></div>
      </section>
      <section className="q-section"><h2>本次答题</h2><dl className="q-rows"><div><dt><AppImage src={resultCompletedIcon} alt="" aria-hidden="true" />完成时间</dt><dd><time dateTime={new Date(a.finishedAt).toISOString()}>{completedTime(a.finishedAt)}</time></dd></div><div><dt><AppImage src={resultStatusIcon} alt="" aria-hidden="true" />参与状态</dt><dd>{a.reason === 'timeout' ? '超时交卷' : '已完成'}</dd></div></dl></section>
      <Link className="q-review-entry" to={`/quiz/activities/${id}/review`}><AppImage src={resultReviewIcon} alt="" aria-hidden="true" /><div><h3>答案回顾</h3><p>{a.answers.length < e.count ? `${e.count - a.answers.length} 题未答，查看解析` : a.correctCount === e.count ? '查看每道题的解析' : `${e.count - a.correctCount} 道错题，查看解析`}</p></div><Icon name="chevron" /></Link>
      <Link className="q-button" to={`/quiz/activities/${id}/ranking`}>查看排行榜<Icon name="arrow" /></Link>
      <Link className="q-discover" to="/quiz">返回活动首页</Link><p className="q-footnote">排名随活动参与情况更新</p>
    </main>
  </div>;
}

function RankingAvatar({ id }) {
  const index = id === 'me' ? 8 : Number(id.replace('demo-', '')) % 9;
  return <span className="q-avatar q-cartoon-avatar" aria-hidden="true" style={{ '--sprite-x': index % 3 * 50 + '%', '--sprite-y': Math.floor(index / 3) * 50 + '%' }} />;
}
RankingAvatar.propTypes = { id: PropTypes.string.isRequired };

export function RankingPage() {
  const { id } = useParams(), { data } = useQuiz();
  const [limit, setLimit] = useState(5);
  const e = data.events.find(event => event.id === id);
  if (!e) return <><Header title="排行榜" /><Empty text="活动不存在" /></>;
  const rows = e.ranking, me = rows.find(row => row.id === 'me'), status = eventStatus(e);
  return <div className="q-ranking-shell"><div className="q-ranking-masthead"><AppImage src={rankingMasthead} width={853} height={421} alt="" aria-hidden="true" loading="eager" /><Header title="排行榜" back={`/quiz/activities/${id}`} /><div className="q-ranking-title"><div><BannerTitle title={e.title} variant="ranking" /><span className={`q-badge${status === '已结束' ? ' q-status-ended' : status === '未开始' ? ' q-status-upcoming' : ''}`}>{status}</span></div></div></div><main className="q-content q-ranking">
    <section className="q-ranking-intro">
      {rows.length ? <div className="q-podium">{[rows[1], rows[0], rows[2]].filter(Boolean).map(row => <div key={row.id} className={`q-podium-place place-${row.rank}${row.rank === 1 ? ' first' : ''}`}><span className={`q-medal q-medal-${row.rank}`}><AppImage src={rankingCrowns[row.rank]} alt="" aria-hidden="true" /><b className="q-sr-only">第{row.rank}名</b></span><RankingAvatar id={row.id} /><h3>{row.name}</h3><strong>{row.score}<small>分</small></strong><p>{duration(row.seconds)}</p></div>)}</div> : <div className="q-empty" role="status"><Icon name="trophy" /><h2>暂无排名</h2><p>{status === '已结束' ? '本次活动暂无成绩记录' : '完成答题后，成绩会显示在这里'}</p></div>}
      <div className={`q-personal-rank${me ? '' : ' is-unranked'}`}><RankingAvatar id="me" /><div><span>我的排名</span><strong>{me ? `第${me.rank}名` : '暂未上榜'}</strong></div><p>{me ? <><strong>{me.score}<small>分</small></strong><span>{duration(me.seconds)}</span></> : status !== '进行中' ? `活动${status}` : <Link to={`/quiz/activities/${id}`}>{e.attempt ? '继续答题' : '去挑战'}<Icon name="chevron" /></Link>}</p></div>
    </section>
    {rows.length > 3 && <section className="q-section"><h2>其他排名</h2><div className="q-rank-head"><span>排名</span><span>参与者</span><span>得分</span><span>用时</span></div>{rows.slice(3, limit + 3).map(row => <div key={row.id} className={`q-rank-row ${row.id === 'me' ? 'is-me' : ''}`}><span>{row.rank}</span><RankingAvatar id={row.id} /><span>{row.name}</span><strong>{row.score}<small>分</small></strong><time>{duration(row.seconds)}</time></div>)}{limit + 3 < rows.length && <button className="q-button" onClick={() => setLimit(value => value + 5)}>查看更多<Icon name="down" /></button>}</section>}
    <p className="q-footnote">分数相同时，用时更短的参与者排在前面</p>
  </main></div>;
}

function RemainingTime({ deadline }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <strong role="timer">{duration(Math.ceil((deadline - now) / 1000))}</strong>;
}
RemainingTime.propTypes = { deadline: PropTypes.number.isRequired };

export function MinePage() {
  const { data } = useQuiz();
  const [filter, setFilter] = useState('全部');
  const joined = data.events.filter(event => event.attempt), completed = joined.filter(event => event.attempt.status === 'completed');
  const list = joined.filter(event => filter === '全部' || (filter === '已完成') === (event.attempt.status === 'completed')).sort((a, b) => b.attempt.startedAt - a.attempt.startedAt);
  return <div className="q-mine-shell"><section className="q-mine-masthead"><AppImage src={mineMasthead} width={853} height={442} alt="" aria-hidden="true" loading="eager" /><Header title="我的参与" /><Stats items={[[joined.length, '参与'], [completed.length, '已完成'], [joined.length - completed.length, '待完成']]} /></section><main className="q-content q-mine">
    <Filters items={['全部', '待完成', '已完成']} value={filter} onChange={setFilter} />
    {list.map(event => {
      const a = event.attempt, done = a.status === 'completed';
      const day = new Date(done ? a.finishedAt : a.startedAt).toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric' }).replace('/', '月') + '日';
      return <section className={`q-mine-record ${done ? 'is-completed' : 'is-active'}`} key={event.id}>
        <div className="q-mine-record-top"><Art type={event.type} source={event.recordThumbnailUrl || event.thumbnailUrl} /><div><h2>{event.title}</h2><div className="q-record-caption"><span className={`q-badge ${done ? 'q-status-upcoming' : ''}`}>{done ? '已完成' : '答题中'}</span><p className="q-mine-date">{day}{done ? '完成' : '参与'}</p></div></div>{done ? <div className="q-mine-result"><span><span>得分</span><strong>{a.score}<small>分</small></strong></span><span><span>用时</span><b>{duration(Math.ceil((a.finishedAt - a.startedAt) / 1000))}</b></span></div> : <div className="q-mine-progress-summary"><div><span>已答 <strong>{a.answers.length}</strong> / {event.count} 题</span><progress aria-label="已答题数" max={event.count} value={a.answers.length} /></div><div><Icon name="clock" /><span>剩余<RemainingTime deadline={a.deadline} /></span></div></div>}</div>
        <div className="q-mine-record-details">
          {!done && <p className="q-notice"><Icon name="notice" />退出后仍在计时，请及时完成。</p>}
          <Link className={`q-button ${done ? 'q-outline' : ''}`} to={`/quiz/activities/${event.id}/${done ? 'result' : 'answer'}`}>{done ? '查看结果与回顾' : '继续答题'}<Icon name="chevron" /></Link>
        </div>
      </section>;
    })}
    {list.length ? (
      <div className="q-mine-footer"><Link className="q-explore-link" to="/quiz">发现更多活动<Icon name="arrow" /></Link></div>
    ) : (
      <section className="q-mine-empty">
        <AppImage src={mineClipboard} width={1254} height={1254} alt="" />
        <h2 aria-live="polite">{filter === '全部' ? '还没有参与记录' : `暂无${filter}的挑战`}</h2>
        <p>{joined.length ? '切换到「全部」查看其他记录' : '选个感兴趣的主题，开始第一次挑战吧'}</p>
        <Link className="q-button" to="/quiz">发现更多活动<Icon name="arrow" /></Link>
      </section>
    )}
  </main></div>;
}

export function ReviewPage() {
  const { id } = useParams(), { data } = useQuiz();
  const [filter, setFilter] = useState('全部题目'), [position, setPosition] = useState(0);
  const e = data.events.find(event => event.id === id), a = e?.attempt;
  if (!a || a.status !== 'completed') return <><Header title="答案回顾" /><Empty text="完成后即可回顾答案" /></>;
  const indices = e.questions.map((_, i) => i).filter(i => filter !== '只看错题' || !a.answers[i]?.correct);
  const index = indices[Math.min(position, indices.length - 1)], q = e.questions[index], answer = a.answers[index];
  const changeFilter = value => {
    setFilter(value);
    setPosition(0);
  };
  return <div className="q-review-shell"><section className="q-review-masthead">
    <Header title="答案回顾" back={`/quiz/activities/${id}/result`} />
    <AppImage src={reviewMasthead} width={853} height={382} alt="" aria-hidden="true" loading="eager" /><div className="q-review-overview"><BannerTitle title={e.title} variant="review" /><div className="q-review-overview-stats"><strong>{a.score}<small>分</small></strong><span>答对 <b>{a.correctCount}</b> / {e.count}</span></div></div></section><main className="q-content q-review">
    <Filters items={['全部题目', '只看错题']} value={filter} onChange={changeFilter} />
    {q ? <>
      <section className="q-review-sheet"><section className="q-question"><div className="q-question-meta"><span className="q-type">{typeName(q.type)}</span><span>{filter === '只看错题' ? `错题 ${position + 1} / ${indices.length}` : `第 ${index + 1} / ${e.count} 题`}</span><span className={`q-review-status ${answer?.correct ? 'correct' : answer ? 'wrong' : ''}`}>{answer?.correct && <Icon name="check" />}{answer?.correct ? '已答对' : answer ? '未答对' : '未作答'}</span></div><h2>{filter === '只看错题' && `第${index + 1}题 · `}{q.title}</h2>
        <div className="q-options">{q.options.map((option, i) => {
          const correct = q.correct.includes(i), wrong = answer?.choices.includes(i) && !correct;
          const missed = q.type === 'multi' && answer && correct && !answer.choices.includes(i);
          return <div className={`q-option ${correct ? 'correct' : wrong ? 'wrong' : ''}`} key={i}><span className="q-letter">{'ABCD'[i]}</span><span>{option}</span><Icon name={correct ? 'check' : wrong ? 'close' : 'circle'} />{missed && <small className="q-missed">漏选</small>}</div>;
        })}</div>
        <div className="q-answer-summary"><p>你的答案<strong className={answer?.correct ? 'correct' : 'wrong'}>{answer ? answer.choices.map(i => 'ABCD'[i]).join('、') : '未作答'}</strong></p><p>正确答案<strong className="correct">{q.correct.map(i => 'ABCD'[i]).join('、')}</strong></p></div>
      </section>
      <section className="q-explanation"><h2><Icon name="bulb" />答案解析</h2><p>{q.explanation}</p>{q.type === 'multi' && <p className="q-notice"><Icon name="notice" />多选题需全部选对才得分</p>}</section>
      <div className="q-button-pair">
        {position > 0 && <button className="q-button q-outline" onClick={() => { setPosition(position - 1); window.scrollTo(0, 0); }}>上一题</button>}
        {position < indices.length - 1
          ? <button className="q-button" onClick={() => { setPosition(position + 1); window.scrollTo(0, 0); }}>下一题<Icon name="arrow" /></button>
          : <Link className="q-button" to={`/quiz/activities/${id}/result`}>返回结果</Link>}
      </div></section>
    </> : <section className="q-review-perfect">
      <Decoration kind="trophy" />
      <h2>全部答对了</h2>
      <div className="q-result-stats">
        <span><span><AppImage src={resultTimeIcon} alt="" />答题用时</span><strong>{duration(Math.ceil((a.finishedAt - a.startedAt) / 1000))}</strong></span>
        {a.rank && <span><span><AppImage src={resultRankIcon} alt="" />当前排名</span><strong>第 {a.rank} 名</strong></span>}
      </div>
      <button type="button" className="q-button" onClick={() => { changeFilter('全部题目'); window.scrollTo(0, 0); }}>
        查看全部解析<Icon name="arrow" />
      </button>
      <Link className="q-discover" to={`/quiz/activities/${id}/result`}>返回挑战结果</Link>
    </section>}
  </main></div>;
}
