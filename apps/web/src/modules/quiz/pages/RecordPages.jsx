import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useParams } from 'react-router-dom';
import { useQuiz } from '../components/QuizContext';
import { Header, Icon, Art, Empty, Filters, Stats, BannerTitle } from '../components/UI';
import { duration, eventStatus, typeName } from '../utils/format';
import resultMasthead from '../assets/result-masthead-approved.webp';
import resultCorrectIcon from '../assets/result-icon-correct-approved.webp';
import resultTimeIcon from '../assets/result-icon-time-approved.webp';
import resultRankIcon from '../assets/result-icon-rank-approved.webp';
import resultCompletedIcon from '../assets/result-icon-completed-approved.webp';
import resultStatusIcon from '../assets/result-icon-status-approved.webp';
import resultReviewIcon from '../assets/result-icon-review-approved.webp';
import resultScoreRays from '../assets/result-score-rays-approved.webp';
import rankingMasthead from '../assets/ranking-masthead-approved.webp';
import firstCrown from '../assets/ranking-crown-1-approved.webp';
import secondCrown from '../assets/ranking-crown-2-approved.webp';
import thirdCrown from '../assets/ranking-crown-3-approved.webp';
import mineMasthead from '../assets/mine-masthead-approved.webp';
import reviewMasthead from '../assets/review-masthead-approved.webp';
import resultTitle from '../assets/result-title-approved.webp';
const rankingCrowns = { 1: firstCrown, 2: secondCrown, 3: thirdCrown };

const completedTime = value => new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(value).replaceAll('/', '.');

export function ResultPage() {
  const { id } = useParams(), { data } = useQuiz();
  const e = data.events.find(event => event.id === id), a = e?.attempt;
  if (!a || a.status !== 'completed') return <><Header title="挑战结果" /><Empty text="完成挑战后即可查看结果" /></>;
  return <div className="q-result-shell"><div className="q-result-masthead"><img src={resultMasthead} width={853} height={530} alt="" aria-hidden="true" /><div className="q-result-heading"><div><span className="q-result-event">{e.title}</span><h2 className="q-banner-lettering"><span className="q-sr-only">挑战完成</span><img src={resultTitle} width={435} height={133} alt="" aria-hidden="true" /></h2><p>{a.reason === 'timeout' ? '时间到，已保存本次答题结果' : '又收获了一份新知识'}</p></div></div></div>
    <main className="q-content q-result">
      <section className="q-result-intro">
        <div className="q-result-scoreboard"><div><p>本次得分</p><div className="q-score-number">{a.score}<small>分</small><img src={resultScoreRays} alt="" aria-hidden="true" /></div><p>满分100分</p></div></div>
        <div className="q-result-stats"><span><span><img src={resultCorrectIcon} alt="" aria-hidden="true" />答对题数</span><strong>{a.correctCount}<small> / {e.count}</small></strong></span><span><span><img src={resultTimeIcon} alt="" aria-hidden="true" />用时</span><strong>{duration(Math.ceil((a.finishedAt - a.startedAt) / 1000))}</strong></span><span><span><img src={resultRankIcon} alt="" aria-hidden="true" />当前排名</span><strong>第{a.rank}名</strong></span></div>
      </section>
      <section className="q-section"><h2>本次答题</h2><dl className="q-rows"><div><dt><img src={resultCompletedIcon} alt="" aria-hidden="true" />完成时间</dt><dd><time dateTime={new Date(a.finishedAt).toISOString()}>{completedTime(a.finishedAt)}</time></dd></div><div><dt><img src={resultStatusIcon} alt="" aria-hidden="true" />参与状态</dt><dd>已完成</dd></div></dl></section>
      <Link className="q-review-entry" to={`/quiz/activities/${id}/review`}><img src={resultReviewIcon} alt="" aria-hidden="true" /><div><h3>回顾这次的收获</h3><p>查看每题答案与解析</p></div><Icon name="chevron" /></Link>
      <Link className="q-button" to={`/quiz/activities/${id}/ranking`}>查看排行榜<Icon name="arrow" /></Link>
      <Link className="q-discover" to="/quiz">返回活动首页</Link><p className="q-footnote">排名随活动参与情况更新</p>
    </main>
  </div>;
}

function RankingAvatar({ id }) {
  const index = id === 'me' ? 8 : Number(id.replace('demo-', '')) % 9;
  return <span className="q-avatar q-cartoon-avatar" aria-hidden="true" style={{ backgroundPosition: `${index % 3 * 50}% ${Math.floor(index / 3) * 50}%` }} />;
}
RankingAvatar.propTypes = { id: PropTypes.string.isRequired };

export function RankingPage() {
  const { id } = useParams(), { data } = useQuiz();
  const [limit, setLimit] = useState(5);
  const e = data.events.find(event => event.id === id);
  if (!e) return <><Header title="排行榜" /><Empty text="活动不存在" /></>;
  const rows = e.ranking, me = rows.find(row => row.id === 'me'), status = eventStatus(e);
  return <div className="q-ranking-shell"><div className="q-ranking-masthead"><img src={rankingMasthead} width={853} height={421} alt="" aria-hidden="true" /><Header title="排行榜" back={`/quiz/activities/${id}`} /><div className="q-ranking-title"><div><BannerTitle title={e.title} variant="ranking" /><span className={`q-badge${status === '已结束' ? ' q-status-ended' : status === '未开始' ? ' q-status-upcoming' : ''}`}>{status}</span><p>同分时，用时更短者排名靠前</p></div></div></div><main className="q-content q-ranking">
    <section className="q-ranking-intro">
      <div className="q-podium">{[rows[1], rows[0], rows[2]].filter(Boolean).map(row => <div key={row.id} className={`q-podium-place place-${row.rank}${row.rank === 1 ? ' first' : ''}`}><span className={`q-medal q-medal-${row.rank}`}><img src={rankingCrowns[row.rank]} alt="" aria-hidden="true" /><b className="q-sr-only">第{row.rank}名</b></span><RankingAvatar id={row.id} /><h3>{row.name}</h3><strong>{row.score}<small>分</small></strong><p>{duration(row.seconds)}</p></div>)}</div>
      <div className={`q-personal-rank${me ? '' : ' is-unranked'}`}><RankingAvatar id="me" /><div><span>我的排名</span><strong>{me ? `第${me.rank}名` : '等待你的挑战'}</strong></div><p>{me ? <><strong>{me.score}<small>分</small></strong><span> · {duration(me.seconds)}</span></> : e.attempt ? '完成后进入排行' : '参与后记录成绩'}</p></div>
    </section>
    {rows.length > 3 && <section className="q-section"><h2>其他排名</h2><div className="q-rank-head"><span>排名 / 参与者</span><span>得分 / 用时</span></div>{rows.slice(3, limit + 3).map(row => <div key={row.id} className={`q-rank-row ${row.id === 'me' ? 'is-me' : ''}`}><span>{row.rank}</span><RankingAvatar id={row.id} /><span>{row.name}</span><strong>{row.score}<small>分</small></strong><time>{duration(row.seconds)}</time></div>)}{limit + 3 < rows.length && <button className="q-button" onClick={() => setLimit(value => value + 5)}>查看更多<Icon name="chevron" /></button>}</section>}
    <p className="q-footnote">活动结束后，排名将最终确定</p>
  </main></div>;
}

export function MinePage() {
  const { data } = useQuiz();
  const [filter, setFilter] = useState('全部');
  const joined = data.events.filter(event => event.attempt), completed = joined.filter(event => event.attempt.status === 'completed');
  const list = joined.filter(event => filter === '全部' || (filter === '已完成') === (event.attempt.status === 'completed')).sort((a, b) => b.attempt.startedAt - a.attempt.startedAt);
  return <div className="q-mine-shell"><section className="q-mine-masthead"><img src={mineMasthead} width={853} height={442} alt="" aria-hidden="true" /><Header title="我的参与" /><Stats items={[[joined.length, '参与'], [completed.length, '已完成'], [joined.length - completed.length, '待完成']]} /></section><main className="q-content q-mine">
    <Filters items={['全部', '待完成', '已完成']} value={filter} onChange={setFilter} />
    {list.map(event => {
      const a = event.attempt, done = a.status === 'completed';
      const day = new Date(done ? a.finishedAt : a.startedAt).toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric' }).replace('/', '月') + '日';
      return <section className={`q-mine-record ${done ? 'is-completed' : 'is-active'}`} key={event.id}>
        <div className="q-mine-record-top"><Art type={event.type} source={event.recordThumbnailUrl || event.thumbnailUrl} /><div><h2>{event.title}</h2><div className="q-record-caption"><span className={`q-badge ${done ? 'q-status-upcoming' : ''}`}>{done ? '已完成' : '答题中'}</span><p className="q-mine-date">{day}{done ? '完成' : '参与'}</p></div></div>{done ? <div className="q-mine-result"><span><span>得分</span><strong>{a.score}<small>分</small></strong></span><span><span>用时</span><b>{duration(Math.ceil((a.finishedAt - a.startedAt) / 1000))}</b></span></div> : <div className="q-mine-progress-summary"><div><span>已答 <strong>{a.answers.length}</strong> / {event.count} 题</span><progress max={event.count} value={a.answers.length} /></div><div><Icon name="clock" /><span>剩余<strong>{duration(Math.ceil((a.deadline - Date.now()) / 1000))}</strong></span></div></div>}</div>
        <div className="q-mine-record-details">
          {!done && <p className="q-notice"><Icon name="notice" />退出后仍在计时，请及时完成。</p>}
          <Link className={`q-button ${done ? 'q-outline' : ''}`} to={`/quiz/activities/${event.id}/${done ? 'result' : 'answer'}`}>{done ? '查看结果与回顾' : '继续答题'}<Icon name="chevron" /></Link>
        </div>
      </section>;
    })}
    {!list.length && <div className="q-empty"><p>{filter === '全部' ? '还没参加活动，挑一个开始吧' : '暂无相关参与记录'}</p></div>}
    <div className="q-mine-footer"><Link className="q-explore-link" to="/quiz">发现更多活动<Icon name="arrow" /></Link></div>
  </main></div>;
}

export function ReviewPage() {
  const { id } = useParams(), { data } = useQuiz();
  const [filter, setFilter] = useState('全部题目'), [position, setPosition] = useState(0);
  const e = data.events.find(event => event.id === id), a = e?.attempt;
  if (!a || a.status !== 'completed') return <><Header title="答案回顾" /><Empty text="完成后即可回顾答案" /></>;
  const indices = e.questions.map((_, i) => i).filter(i => filter !== '只看错题' || !a.answers[i]?.correct);
  const index = indices[Math.min(position, indices.length - 1)], q = e.questions[index], answer = a.answers[index];
  return <div className="q-review-shell"><section className="q-review-masthead"><img src={reviewMasthead} width={853} height={382} alt="" aria-hidden="true" /><div className="q-review-overview"><h1 className="q-sr-only">答案回顾</h1><BannerTitle title={e.title} variant="review" /><div className="q-review-overview-stats"><strong>{a.score}<small>分</small></strong><span>答对 <b>{a.correctCount}</b> / {e.count} 题</span></div></div></section><main className="q-content q-review">
    <Filters items={['全部题目', '只看错题']} value={filter} onChange={value => { setFilter(value); setPosition(0); }} />
    {q ? <>
      <section className="q-review-sheet"><section className="q-question"><div className="q-question-meta"><span className="q-type">{typeName(q.type)}</span><span>第 {index + 1} / {e.count} 题</span><span className={`q-review-status ${answer?.correct ? 'correct' : answer ? 'wrong' : ''}`}>{answer?.correct && <Icon name="check" />}{answer?.correct ? '已答对' : answer ? '未答对' : '未作答'}</span></div><h2>{q.title}</h2>
        <div className="q-options">{q.options.map((option, i) => {
          const correct = q.correct.includes(i), wrong = answer?.choices.includes(i) && !correct;
          const missed = q.type === 'multi' && answer && correct && !answer.choices.includes(i);
          return <div className={`q-option ${correct ? 'correct' : wrong ? 'wrong' : ''}`} key={i}><span className="q-letter">{'ABCD'[i]}</span><span>{option}</span><Icon name={correct ? 'check' : wrong ? 'close' : 'circle'} />{missed && <small className="q-missed">漏选</small>}</div>;
        })}</div>
        <div className="q-answer-summary"><p>你的答案：<strong className={answer?.correct ? 'correct' : 'wrong'}>{answer ? answer.choices.map(i => 'ABCD'[i]).join('、') : '未作答'}</strong></p><p>正确答案：<strong className="correct">{q.correct.map(i => 'ABCD'[i]).join('、')}</strong></p></div>
      </section>
      <section className="q-explanation"><h2>一起了解一下</h2><p>{q.explanation}</p>{q.type === 'multi' && <p className="q-notice"><Icon name="notice" />多选题需全部选对才得分</p>}</section>
      <div className="q-button-pair"><button className="q-button q-outline" disabled={position === 0} onClick={() => { setPosition(value => value - 1); window.scrollTo(0, 0); }}>上一题</button><button className="q-button" disabled={position >= indices.length - 1} onClick={() => { setPosition(value => value + 1); window.scrollTo(0, 0); }}>下一题</button></div></section>
    </> : <Empty text="全部答对了，继续保持这份好奇心！" />}
    <Link className="q-discover q-review-return" to={`/quiz/activities/${id}/result`}>返回挑战结果</Link>
  </main></div>;
}
