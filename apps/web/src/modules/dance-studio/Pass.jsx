import { imageBackground } from '../../shared/utils/image';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import P from 'prop-types';
import { CaretRight, ArrowUpRight } from '@phosphor-icons/react';
import { StudioMark, Row, Actions, Tabs } from './Shared';
import { balance, expiry, cardIssue, cardScope, plans, orderCard, today, venue } from './model';
import { art, useDance } from './context';

const terms = (p) =>
  (p.uses === null ? '不限次' : p.uses + ' 次') +
  ' · ' +
  (p.validDays === null ? '不限期' : p.validDays + ' 天');

const categories = ['all', 'limited', 'unlimited'];
const planIds = new Map(Object.entries(plans).map(([id, plan]) => [plan.name, id]));

export function Membership() {
  const { state } = useLocation();
  const [query, setQuery] = useSearchParams();
  const tab = Math.max(0, categories.indexOf(query.get('type')));
  return (
    <>
      <div className="ad-bleed ad-membership-cover" style={imageBackground(art('class'))}>
        <h2>
          找到你的
          <br />
          上课节奏
        </h2>
        <span>HIP HOP · JAZZ · URBAN</span>
      </div>
      <Tabs
        list={['全部卡种', '按次使用', '不限次数']}
        mode="ad-under"
        value={tab}
        set={(i) => setQuery(i ? { type: categories[i] } : {}, { replace: true, state })}
      />
      <section className="ad-plans">
        <Plans type={categories[tab]} />
      </section>
    </>
  );
}

export function Plans({ type = 'all' }) {
  const { go } = useDance();
  return Object.entries(plans)
    .filter(([, p]) => type === 'all' || (p.uses === null) === (type === 'unlimited'))
    .map(([id, p]) => (
      <button className="ad-product" key={id} onClick={() => go('buy-card?plan=' + id)}>
        <span className="ad-mini" data-plan={id}>
          <StudioMark />
        </span>
        <span>
          <b>{p.name}</b>
          <small>{terms(p)}</small>
          <small>{cardScope(p)}</small>
        </span>
        <span>
          <strong>¥{p.price}</strong>
          <del aria-label={`原价 ¥${p.originalPrice}`}>¥{p.originalPrice}</del>
          <span className="ad-inline">
            购买
            <ArrowUpRight weight="bold" />
          </span>
        </span>
      </button>
    ));
}
Plans.propTypes = { type: P.string };

export function PlanPreview({ plan, status }) {
  const end = expiry({ ...plan, start: today });
  return (
    <section className="ad-pass ad-preview" data-plan={planIds.get(plan.name)}>
      <div className="ad-between">
        <h1>{plan.name}</h1>
        <small>{venue.branch}</small>
      </div>
      <p>
        {terms(plan)}
        <span>{cardScope(plan)}</span>
      </p>
      <small>
        {status ? '尚未开卡' : today.replaceAll('-', '.') + (end ? ' – ' + end.replaceAll('-', '.') : ' 起')}
      </small>
    </section>
  );
}
PlanPreview.propTypes = { plan: P.object.isRequired, status: P.string };

export function BuyCard() {
  const { data, save, go } = useDance();
  const [query] = useSearchParams();
  const selected = query.get('plan');
  if (!Object.hasOwn(plans, selected)) return <Navigate to="/dance-studio/membership" replace />;
  const plan = plans[selected];
  function checkout() {
    const pending = data.records.find(
      (r) => r.kind === 'card' && r.planId === selected && r.status === '待支付',
    );
    if (pending) return go('pay/' + pending.id);
    const next = orderCard(data, selected);
    if (save(next)) go('pay/' + next.records[0].id);
  }
  return (
    <>
      <PlanPreview plan={plan} />
      <h3>会员卡权益</h3>
      <Row label="上课次数">{plan.uses === null ? '不限次' : plan.uses + ' 次'}</Row>
      <Row label="有效期">{plan.validDays === null ? '不限期' : '开卡起 ' + plan.validDays + ' 天'}</Row>
      <Row label="适用课程">{cardScope(plan)}</Row>
      <Row label="适用场馆">
        {venue.name} · {venue.branch}
      </Row>
      <h3>购卡须知</h3>
      <ul>
        <li>支付成功后立即开卡，同名卡的次数和有效期分别计算。</li>
        {plan.validDays !== null && <li>开卡当天为第 1 天，上课日期须在有效期内。</li>}
        <li>
          {plan.uses === null
            ? '预约适用团课不限次数，满员时可候补。'
            : '预约或补位成功后扣 1 次，取消成功后返还原卡。'}
        </li>
        <li>私教与场租需另行付款。演示支付不会实际扣款。</li>
      </ul>
      <Actions>
        <span className="ad-card-total">
          合计 <strong>¥{plan.price}</strong>
          <del aria-label={`原价 ¥${plan.originalPrice}`}>¥{plan.originalPrice}</del>
        </span>
        <button onClick={checkout}>立即购买</button>
      </Actions>
    </>
  );
}

export function Pass({ card, all, issue, details }) {
  const { data } = useDance();
  const reason = issue ?? cardIssue(data, card);
  const left = balance(data, card.id);
  const end = expiry(card);
  const sameName = data.cards.some((c) => c.id !== card.id && c.name === card.name);
  const held = data.records.filter((r) => r.cardId === card.id && r.charged && r.status === '已预约').length;
  return (
    <div className={'ad-pass' + (reason ? ' expired' : '')} data-plan={planIds.get(card.name)}>
      <div className="ad-between">
        <h1>{card.name}</h1>
        {all || details ? (
          <span className="ad-inline">
            {all ? '全部会员卡' : '查看详情'}
            <CaretRight />
          </span>
        ) : (
          <small>{reason || cardScope(card)}</small>
        )}
      </div>
      <p>
        {left === null ? (
          <b>不限次</b>
        ) : (
          <>
            剩余可用 <b>{left}</b> 次
          </>
        )}
        {held > 0 && (
          <span>
            已占用 <b>{held}</b> 次
          </span>
        )}
      </p>
      <small>
        {sameName && '尾号 ' + (card.number || card.id) + ' · '}
        {end ? '有效期至 ' + end.replaceAll('-', '.') : '不限期'}
        {(details || (all && card.courseIds)) && ' · ' + (reason || cardScope(card))}
      </small>
    </div>
  );
}
Pass.propTypes = { card: P.object.isRequired, all: P.bool, issue: P.string, details: P.bool };
