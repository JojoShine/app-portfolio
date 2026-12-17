import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, CaretRight, CaretDown, X } from '@phosphor-icons/react';
import { appConfig } from '../../app/config/env';
import { Banner, Card, Empty, OptionSheet, ShopLink } from './Shared';
import { clock, date, end, month, pad, root, selectedBatch, status, toast, useCity } from './model';

const categories = ['全部', '餐饮', '零售', '文旅', '商超'];
export function Center() {
  const { now, batches, offers, tickets, busy, save, alarms, saveAlarms } = useCity();
  const [params, setParams] = useSearchParams();
  const [won, setWon] = useState(null);
  const filter = categories.includes(params.get('category')) ? params.get('category') : '全部';
  const { current, index, batch } = selectedBatch(
    batches,
    now,
    batches.findIndex((b) => String(b.start) === params.get('batch')),
  );
  const upcoming = index > current;
  const ended = index < current;
  const seconds = Math.max(0, Math.ceil((batch.start - now) / 1000));
  const list = filter === '全部' ? offers : offers.filter((o) => o.category === filter);
  function select(key, value) {
    const q = new URLSearchParams(params);
    q.set(key, value);
    setParams(q, { replace: true });
  }
  async function claim(o) {
    const ticket = await save('/claim', { batch: batch.start, kind: o.id });
    if (ticket) {
      if (alarms.some((a) => a.kind === o.id)) saveAlarms(alarms.filter((a) => a.kind !== o.id));
      setWon(ticket);
    }
  }
  function button(o) {
    const held = tickets.find((t) => t.kind === o.id && date(t.day) === date(now));
    if (held)
      return held.usedAt ? (
        <button className="cc-btn" disabled>
          今日已领
        </button>
      ) : (
        <Link className="cc-btn cc-outline" to={root + '/ticket/' + held.id}>
          去使用
        </Link>
      );
    if (ended || !batch.remaining[o.id])
      return (
        <button className="cc-btn" disabled>
          {ended ? '已结束' : '已领完'}
        </button>
      );
    if (!upcoming)
      return (
        <button className="cc-btn" disabled={busy} onClick={() => claim(o)}>
          立即领
        </button>
      );
    const alarm = alarms.find((a) => a.kind === o.id && a.start === batch.start);
    function toggle() {
      if (!alarm && seconds <= 300) {
        toast('距离开抢不足 5 分钟，请留在页面等待');
        return;
      }
      if (
        saveAlarms(
          alarm ? alarms.filter((a) => a !== alarm) : [...alarms, { kind: o.id, start: batch.start }],
        )
      )
        toast(alarm ? '已取消提醒' : '开抢前 5 分钟在应用内提醒');
    }
    return (
      <button className="cc-btn cc-outline" aria-pressed={!!alarm} onClick={toggle}>
        {alarm ? (
          <>
            <Bell />
            已提醒
          </>
        ) : (
          '提醒我'
        )}
      </button>
    );
  }
  return (
    <>
      <Banner>
        <div className="cc-pitch">
          <strong>
            城市好券
            <br />
            全城通用
          </strong>
          <p>
            每天 <time>10:00</time> 开抢
          </p>
          <Link to={root + '/rules'}>
            活动规则
            <CaretRight />
          </Link>
        </div>
      </Banner>
      <div className="cc-sessions cc-paper">
        {batches.map((b, i) => (
          <button
            key={b.start}
            className={i < current ? 'is-ended' : i === current ? 'is-live' : ''}
            aria-pressed={i === index}
            onClick={() => select('batch', b.start)}
          >
            <b>{clock(b.start)}</b>
            <span>{i < current ? '本场已结束' : i === current ? '抢券中' : '即将开始'}</span>
          </button>
        ))}
      </div>
      {upcoming && (
        <div className="cc-countdown">
          距本场开抢{' '}
          {[Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((part, i) => (
            <span key={i}>
              <b>{pad(part)}</b>
            </span>
          ))}
        </div>
      )}
      <nav className="cc-tabs">
        {categories.map((c) => (
          <button key={c} aria-pressed={c === filter} onClick={() => select('category', c)}>
            {c}
          </button>
        ))}
      </nav>
      <div className="cc-list">
        {list.map((o) => (
          <Card key={o.id} offer={o} remaining={batch.remaining[o.id]} action={button(o)} footer />
        ))}
      </div>
      {upcoming && (
        <p className="cc-note">
          <Bell />
          开抢前 5 分钟在应用内提醒
        </p>
      )}
      <ShopLink kind={filter === '全部' ? undefined : list[0].id} />
      {won && (
        <dialog
          ref={(node) => {
            if (node && !node.open) node.showModal();
          }}
          className="cc-success"
          aria-label="领券成功"
          onCancel={() => setWon(null)}
        >
          <div className="cc-icon" />
          <h2>领券成功</h2>
          <p>消费券已放入我的券包</p>
          <Card offer={offers[won.kind]} ticket={won} action={<span />} />
          <Link className="cc-btn" to={root + '/wallet'}>
            查看券包
          </Link>
          <button className="cc-text" onClick={() => setWon(null)}>
            继续领券
          </button>
          <button className="cc-x" aria-label="关闭" onClick={() => setWon(null)}>
            <X />
          </button>
        </dialog>
      )}
    </>
  );
}

export function Rules() {
  const { expiresAt, now } = useCity();
  const go = useNavigate();
  const mm = Number(date(now).slice(5, 7)) + '月';
  const rules = [
    ['领取时间', '每日 10:00、15:00、20:00 分批发放，领完即止。'],
    ['领取方式', '每人每天每种券限领 1 张，可在我的券包查看。'],
    ['使用范围', '仅限参加活动的商户，到店消费满指定金额即可抵扣。'],
    ['使用须知', '结账时出示券码，每笔订单限用 1 张，不可叠加使用。'],
    ['有效期', '使用截止时间为 ' + end(expiresAt) + ' 23:59。'],
  ];
  return (
    <>
      <Banner mode="rules">
        <div className="cc-pitch">
          <strong>城市好券</strong>
          <p>
            {mm}1日 — {mm}
            {end(expiresAt).slice(-2)}日
          </p>
        </div>
        <div className="cc-icon scroll" />
      </Banner>
      <section className="cc-paper cc-rule-list">
        {rules.map(([title, text], i) => (
          <div key={title}>
            <b>{pad(i + 1)}</b>
            <div>
              <h3>{title}</h3>
              {text}
            </div>
          </div>
        ))}
      </section>
      <button
        className="cc-btn cc-wide"
        onClick={() => (window.history.state?.idx > 0 ? go(-1) : go(root, { replace: true }))}
      >
        我知道了
      </button>
    </>
  );
}

// 空白演示账户展示往期票样，不计入券包余额，也不进入核销接口。
function samples(now, used) {
  const start = Date.parse(month(now) + '-01T00:00:00+08:00');
  return (used ? [0, 1, 2] : [1, 2]).map((kind, i) => ({
    id: 'sample-' + kind,
    kind,
    sample: true,
    expiresAt: start,
    usedAt: used ? start - (i + 1) * 86400000 + 54000000 : null,
    shop: kind === 1 ? 1 : 0,
  }));
}

const monthLabel = (id) => id.replace('-', '年') + '月';

export function Wallet() {
  const { tickets, now, offers } = useCity();
  const [params, setParams] = useSearchParams();
  const [choosingMonth, setChoosingMonth] = useState(false);
  const tabs = ['待使用', '已使用', '已过期'];
  const tab = tabs.includes(params.get('tab')) ? params.get('tab') : tabs[0];
  const available = tickets
    .filter((t) => status(t, now) === tabs[0])
    .sort((a, b) => offers[b.kind].value - offers[a.kind].value);
  const rows = tickets.filter((t) => status(t, now) === tab);
  const example = appConfig.publicDemo && !rows.length && tab !== tabs[0];
  const history = example ? samples(now, tab === '已使用') : rows;
  const getMonth = (t) => month(t.usedAt || +new Date(t.expiresAt) - 1);
  const months = [...new Set(history.map(getMonth))].sort().reverse();
  const selected = months.includes(params.get('month')) ? params.get('month') : months[0];
  const list = tab === tabs[0] ? available : history.filter((t) => getMonth(t) === selected);
  return (
    <>
      <Banner mode="wallet">
        <div className="cc-balance">
          可用消费券
          <div>
            <b>{available.length}</b>张
          </div>
        </div>
      </Banner>
      <nav className="cc-tabs cc-paper">
        {tabs.map((s, i) => (
          <button key={s} aria-pressed={tab === s} onClick={() => setParams({ tab: s }, { replace: true })}>
            {s}
            {!i && ' (' + available.length + ')'}
          </button>
        ))}
      </nav>
      {tab !== tabs[0] && selected && (
        <div className="cc-month">
          {months.length > 1 ? (
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={choosingMonth}
              onClick={() => setChoosingMonth(true)}
            >
              {monthLabel(selected)}<CaretDown aria-hidden="true" />
            </button>
          ) : (
            <span>{monthLabel(selected)}</span>
          )}
          {example && <small>往期示例</small>}
          {choosingMonth && months.length > 1 && (
            <OptionSheet
              title="选择记录月份"
              options={months.map((id) => ({ id, name: monthLabel(id) }))}
              value={selected}
              onSelect={(id) => setParams({ tab, month: id }, { replace: true })}
              onClose={() => setChoosingMonth(false)}
            />
          )}
        </div>
      )}
      <div className="cc-list">
        {list.map((t) => (
          <Card key={t.id} offer={offers[t.kind]} ticket={t} footer />
        ))}
      </div>
      {!list.length && <Empty text={'暂无' + tab + '的消费券'} />}
      {tab === '已过期' ? (
        <Link className="cc-gift" to={root}>
          <h2>新一轮好券已上线</h2>
          <span className="cc-btn">
            去领券
            <CaretRight />
          </span>
        </Link>
      ) : tab === '已使用' && list.length ? (
        <p className="cc-note">没有更多记录了</p>
      ) : (
        <Link className="cc-link" to={root}>
          去领取更多好券
          <CaretRight />
        </Link>
      )}
    </>
  );
}
