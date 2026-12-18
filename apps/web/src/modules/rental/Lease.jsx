import AppImage from '../../shared/components/AppImage';
import { useState, useEffect, useRef } from 'react';
import P from 'prop-types';
import {
  Check,
  CheckCircle,
  Clock,
  CaretRight,
  ArrowCounterClockwise,
  MagnifyingGlass,
  MagnifyingGlassPlus,
  Scan,
} from '@phosphor-icons/react';
import { art, useRental, download, tell } from './context';
import {
  today,
  now,
  nextMonth,
  months,
  terms,
  money,
  period,
  endDate,
  unit,
  dot,
  homeById,
  schedule,
  billPeriod,
  contractState,
  message,
} from './data';
import { Header, Row, DateField, Panel, Listing, Foot, Tabs, Hint, Chips, Agreement, Empty } from './UI';
import { pages, contractPdf } from './document';

function Step({ step }) {
  return (
    <div className="rt-steps">
      {['身份核验', '核对合同', '电子签名', '签署完成'].map((s, i) => (
        <div key={s} className={i <= step ? 'done' : ''}>
          <b>{i < step || step === 3 ? <Check weight="bold" /> : i + 1}</b>
          {s}
        </div>
      ))}
    </div>
  );
}
Step.propTypes = { step: P.number };
function Online({ step, children }) {
  return (
    <>
      <Header title="在线签约" />
      <Step step={step} />
      {children}
    </>
  );
}
Online.propTypes = { ...Step.propTypes, children: P.node };
function Summary({ c }) {
  const h = homeById(c.home);
  return (
    <>
      <Row label="租赁期限">{period(c)}</Row>
      <Row label="月租金">{money(h.rent)}</Row>
      <Row label="付款方式">押一付三</Row>
      <Row label="租赁押金">{money(h.rent)}</Row>
    </>
  );
}
Summary.propTypes = { c: P.object };
function Amounts({ rent }) {
  return (
    <>
      <Row label="首期租金（3 个月）">{money(3 * rent)}</Row>
      <Row label="租赁押金（1 个月）">{money(rent)}</Row>
      <div className="rt-total">
        <b>首期应付</b>
        <strong>{money(rent * 4)}</strong>
      </div>
    </>
  );
}
Amounts.propTypes = { rent: P.number };

export function Apply() {
  const { home: h, go, putLease, draft, setDraft, state } = useRental();
  const c = draft?.home === h.id ? draft : { home: h.id, start: nextMonth(), months: 12 };
  const existing = state.leases.find((l) => l.home === h.id && !l.unit);
  function submit() {
    if (existing) return go((existing.stage === 'signed' ? 'contract' : existing.stage) + '/' + existing.id);
    if (!c.start || c.start < today()) return tell('请选择有效起租日期');
    const id = 'HA' + today().replaceAll('-', '') + String(Date.now()).slice(-6);
    putLease({ ...c, id, stage: 'verify', payments: [] }, 'verify/' + id);
  }
  return (
    <>
      <Header title="租赁申请" />
      <Panel>
        <Listing compact home={h} />
      </Panel>
      <Panel title="选择租期">
        <Chips
          items={terms}
          value={terms[months.indexOf(c.months)]}
          onChange={(_, i) => setDraft({ ...c, months: months[i] })}
        />
        <DateField label="起租日期" value={c.start} min={today()} onChange={(start) => setDraft({ ...c, start })} />
        <Row large label="到期日期">
          {c.start ? dot(endDate(c.start, c.months)) : '请选择起租日期'}
        </Row>
      </Panel>
      <Panel
        title="租金与押金"
        right={
          <button
            onClick={() => {
              if (!c.start || c.start < today()) return tell('请选择有效起租日期');
              setDraft(c);
              go('fees/' + h.id);
            }}
          >
            费用明细 <CaretRight />
          </button>
        }
      >
        <Row label="月租金">{money(h.rent)}</Row>
        <Row label="付款方式">押一付三</Row>
        <Row label="租赁押金">{money(h.rent)}</Row>
        <div className="rt-total">
          <b>首期应付</b>
          <strong>{money(h.rent * 4)}</strong>
        </div>
      </Panel>
      <p className="rt-note">
        {existing ? '该房源已有申请，可查看合同进度。' : '提交申请后，需完成模拟身份核验并核对租赁合同。'}
      </p>
      <Foot>
        <button className="rt-btn" onClick={submit}>
          {existing ? '查看已有申请' : '提交租赁申请'}
        </button>
      </Foot>
    </>
  );
}
export function Fees() {
  const { draft, home: h, prev } = useRental();
  const c = draft?.home === h.id && draft.start ? draft : { home: h.id, start: nextMonth(), months: 12 };
  const showMonths = c.start.endsWith('-01') && c.start.slice(0, 4) === endDate(c.start, c.months).slice(0, 4);
  return (
    <>
      <Header title="费用明细" />
      <Hint icon="wallet" title={'首期应付 ' + money(h.rent * 4)}>
        含 3 个月租金和 1 个月押金
      </Hint>
      <Panel title="首期费用">
        <Amounts rent={h.rent} />
      </Panel>
      <Panel title={c.months === 12 ? '全年付款计划' : '租期付款计划'}>
        <p>{h.name} · 押一付三</p>
        <hr />
        {schedule(c).map((b) => (
          <div className="rt-installment" key={b.index}>
            <p>
              {showMonths ? b.start.slice(5, 7) + '–' + b.end.slice(5, 7) + ' 月' : billPeriod(b)}
              {b.deposit > 0 && <span>（含押金）</span>}
            </p>
            <b>{money(b.total)}</b>
          </div>
        ))}
        <hr />
        <Row label={<b>租金合计（不含押金）</b>}>
          <b>{money(h.rent * c.months)}</b>
        </Row>
      </Panel>
      <p className="rt-note">水电、燃气等生活费用按实际用量另计。</p>
      <Foot>
        <button className="rt-btn" onClick={prev}>
          返回申请
        </button>
      </Foot>
    </>
  );
}
function Person({ verified = false }) {
  return (
    <>
      <Row large={!verified} label={verified ? '姓名' : '真实姓名'}>
        林晓
      </Row>
      {!verified && (
        <Row large label="证件类型">
          居民身份证
        </Row>
      )}
      <Row large={!verified} label="身份证号">
        3206 **** **** **2618
      </Row>
      <Row large={!verified} label="手机号码">
        138 **** 6208
      </Row>
    </>
  );
}
Person.propTypes = { verified: P.bool };
export function Verify() {
  const { lease: c, putLease, info } = useRental();
  const [agree, set] = useState(false);
  return (
    <Online step={0}>
      <Hint icon="shield" title="确认本人身份">
        身份信息用于本次模拟签约
      </Hint>
      <Panel title="签约人信息">
        <Person />
      </Panel>
      <Panel>
        <Row
          label={
            <>
              <Scan color="var(--rt)" />
              人脸核验
            </>
          }
        >
          模拟核验
        </Row>
      </Panel>
      <p className="rt-note">使用示例身份，不采集人脸、证件或真实手机号。</p>
      <Agreement checked={agree} set={set}>
        我已阅读并同意
        <button
          onClick={() =>
            info('个人信息处理授权书', '仅使用虚构的演示身份进行核验。模拟签名和签约记录只保存在本机。')
          }
        >
          个人信息处理授权书
        </button>
      </Agreement>
      <Foot>
        <button
          className="rt-btn"
          onClick={() =>
            agree ? putLease({ ...c, stage: 'verified' }, 'verified/' + c.id) : tell('请先阅读并同意授权书')
          }
        >
          开始身份核验
        </button>
      </Foot>
    </Online>
  );
}
export function Verified() {
  const { home, lease: c, putLease } = useRental();
  return (
    <Online step={0}>
      <Hint big icon="shield" title="身份核验通过">
        示例身份已确认，请继续核对合同。
      </Hint>
      <Panel title="实名认证信息">
        <hr />
        <Person verified />
        <Row label="核验结果">
          <span className="rt-link">
            <CheckCircle /> 已通过
          </span>
        </Row>
      </Panel>
      <Panel>
        <Listing home={home} compact />
      </Panel>
      <Foot>
        <button className="rt-btn" onClick={() => putLease({ ...c, stage: 'review' }, 'review/' + c.id)}>
          下一步，核对合同
        </button>
      </Foot>
    </Online>
  );
}
function Doc({ text }) {
  const { lease, go } = useRental();
  return (
    <button className="rt-document" onClick={() => go('preview/' + lease.id)}>
      <AppImage alt="" src={art('paper')} />
      <div>
        <b>房屋租赁合同</b>
        <p>{text || lease.id}</p>
      </div>
      <CaretRight />
    </button>
  );
}
Doc.propTypes = { text: P.string };
export function Review() {
  const { home, lease: c, putLease, go } = useRental();
  const [agree, set] = useState(false);
  return (
    <Online step={1}>
      <Panel>
        <Listing compact home={home} />
        <hr />
        <Summary c={c} />
      </Panel>
      <Panel title="合同双方" right={<small>已核验</small>}>
        <Row label="出租方">王明</Row>
        <Row label="承租方">林晓</Row>
      </Panel>
      <Panel>
        <Doc text="点击查看合同全文" />
      </Panel>
      <Agreement checked={agree} set={set}>
        我已阅读并同意<button onClick={() => go('preview/' + c.id)}>《房屋租赁合同》</button>
      </Agreement>
      <Foot>
        <button
          className="rt-btn"
          onClick={() => (agree ? putLease({ ...c, stage: 'sign' }, 'sign/' + c.id) : tell('请阅读并同意租赁合同'))}
        >
          下一步，电子签名
        </button>
      </Foot>
    </Online>
  );
}
export function Preview() {
  const { lease: c, prev } = useRental();
  const [page, set] = useState(0);
  const [large, zoom] = useState(false);
  const doc = pages(c);
  function change(n) {
    set(n);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <Header
        title="合同预览"
        right={
          <button aria-label="缩放正文" aria-pressed={large} onClick={() => zoom(!large)}>
            <MagnifyingGlassPlus />
          </button>
        }
      />
      <article className={'rt-paper' + (large ? ' zoom' : '')}>
        <div className="rt-between">
          <small>{c.id}</small>
          <small>示例合同 · 预览</small>
        </div>
        <hr />
        <h2>房屋租赁合同</h2>
        <p>出租方（甲方） 王明</p>
        <p>承租方（乙方） 林晓</p>
        {doc[page].map(([title, body]) => (
          <section key={title}>
            <b>{title}</b>
            <p>{body}</p>
          </section>
        ))}
        {page === 5 && c.signature && <AppImage src={c.signature} alt="承租方示例签名" />}
        <hr />
        <center>
          第 {page + 1} 页 / 共 {doc.length} 页
        </center>
      </article>
      <Foot>
        <button className="rt-btn soft" disabled={!page} onClick={() => change(page - 1)}>
          上一页
        </button>
        <button className="rt-btn" onClick={() => (page === doc.length - 1 ? prev() : change(page + 1))}>
          {page === doc.length - 1 ? '完成阅读' : '下一页'}
        </button>
      </Foot>
    </>
  );
}
export function Sign() {
  const { lease: c, go, signature } = useRental();
  const pad = useRef(null),
    point = useRef(null);
  const [signed, mark] = useState(false);
  const [agree, set] = useState(false);
  function draw(e) {
    const canvas = pad.current,
      rect = canvas.getBoundingClientRect(),
      ctx = canvas.getContext('2d');
    const x = ((e.clientX - rect.left) * canvas.width) / rect.width,
      y = ((e.clientY - rect.top) * canvas.height) / rect.height;
    if (e.type === 'pointerdown') {
      canvas.setPointerCapture(e.pointerId);
      point.current = [x, y];
      return;
    }
    if (!point.current || !canvas.hasPointerCapture(e.pointerId)) return;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#25221f';
    ctx.beginPath();
    ctx.moveTo(...point.current);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (Math.hypot(x - point.current[0], y - point.current[1]) > 1) mark(true);
    point.current = [x, y];
  }
  function submit() {
    if (!signed || !agree) return tell('请绘制示例签名并勾选确认');
    signature.current = { id: c.id, data: pad.current.toDataURL() };
    go('code/' + c.id);
  }
  return (
    <Online step={2}>
      <div className="rt-intro">
        <h1>请签署本人姓名</h1>
        <p>请手写示例姓名「林晓」，请勿使用真实签名。</p>
      </div>
      <Panel>
        <div className="rt-between">
          <small>签名区</small>
          <button
            onClick={() => {
              pad.current.getContext('2d').clearRect(0, 0, 900, 360);
              mark(false);
            }}
          >
            <ArrowCounterClockwise /> 重写
          </button>
        </div>
        <canvas
          ref={pad}
          className="rt-pad"
          width="900"
          height="360"
          aria-label="签名区"
          onPointerDown={draw}
          onPointerMove={draw}
          onLostPointerCapture={() => (point.current = null)}
        />
        <hr />
        <center>请保持字迹清晰可辨</center>
      </Panel>
      <Panel>
        <Doc text="承租方签名 · 林晓" />
      </Panel>
      <Agreement checked={agree} set={set}>
        确认以上为示例签名，仅用于本次模拟签约。
      </Agreement>
      <Foot>
        <button className="rt-btn" onClick={submit}>
          确认签名并验证
        </button>
      </Foot>
    </Online>
  );
}
export function Code() {
  const { lease: c, putLease, signature, info } = useRental();
  const [code, set] = useState('');
  const [time, tick] = useState(60);
  const [digits, reset] = useState('386120');
  const input = useRef(null);
  useEffect(() => {
    const timer = setInterval(() => tick((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
  }, []);
  function submit() {
    if (code !== digits) return tell('验证码不正确，请输入演示验证码');
    const next = { ...c, signature: signature.current.data, tenant: now(), stage: 'waiting' };
    putLease(
      next,
      'waiting/' + c.id,
      message('paper', '等待出租方签署', unit(c) + ' · 你已签名，等待出租方签署。', 'contract/' + c.id, '查看合同')
    );
  }
  return (
    <main className="rt-white rt-code">
      <Header title="签署验证" />
      <Step step={2} />
      <h1>输入短信验证码</h1>
      <p>
        演示验证码 <b className="rt-link">{digits}</b>，不会发送真实短信
      </p>
      <label>
        {Array.from({ length: 6 }, (_, i) => (
          <b key={i} className={i === code.length ? 'cursor' : ''}>
            {code[i]}
          </b>
        ))}
        <input
          ref={input}
          aria-label="验证码"
          inputMode="numeric"
          autoFocus
          maxLength={6}
          value={code}
          onChange={(e) => set(e.target.value.replace(/\D/g, ''))}
        />
      </label>
      <div className="rt-between">
        <button
          disabled={time > 0}
          onClick={() => {
            tick(60);
            reset(String(Math.floor(100000 + Math.random() * 900000)));
            set('');
            input.current.focus();
          }}
        >
          {time ? time + ' 秒后重新获取' : '重新获取'}
        </button>
        <button
          className="rt-link"
          onClick={() => info('演示验证码', '请直接输入页面上的六位数字，无需接收短信。')}
        >
          收不到验证码？
        </button>
      </div>
      <button className="rt-btn" onClick={submit}>
        验证并签署
      </button>
      <center>验证通过后，将提交你的模拟合同签名。</center>
    </main>
  );
}
function Timeline() {
  const { lease: c } = useRental();
  return (
    <Panel title="签署进度">
      {['承租方 · 林晓', '出租方 · 王明'].map((name, i) => {
        const time = i ? c.owner : c.tenant;
        return (
          <div key={name} className="rt-step">
            {time ? <CheckCircle weight="fill" color="var(--rt)" /> : <Clock />}
            <div>
              <b>{name}</b>
              <p>{time || '等待签署'}</p>
            </div>
            <span className={time ? 'rt-link' : ''}>{time ? '已签署' : '待签署'}</span>
          </div>
        );
      })}
    </Panel>
  );
}
export function Waiting() {
  const { home, go, lease: c, putLease } = useRental();
  function complete() {
    putLease(
      { ...c, stage: 'signed', owner: now() },
      'done/' + c.id,
      message('paper', '签约完成', unit(c) + ' · 双方已签署，合同已归档。', 'contract/' + c.id, '查看合同')
    );
  }
  return (
    <>
      <Header title="签署进度" back={() => go('contracts', true)} />
      <Hint big icon="clock" title="等待出租方签署">
        你已完成签名，双方签署后将收到消息通知。
      </Hint>
      <Timeline />
      <Panel>
        <Doc />
        <hr />
        <Listing home={home} compact />
      </Panel>
      <Foot>
        <button className="rt-btn soft" onClick={() => go('contract/' + c.id)}>
          查看合同
        </button>
        <button className="rt-btn" onClick={complete}>
          模拟出租方签署
        </button>
      </Foot>
    </>
  );
}
function Download({ label }) {
  const { lease } = useRental();
  const [busy, set] = useState(false);
  async function save() {
    set(true);
    try {
      download(await contractPdf(lease), lease.id + '-示例合同.pdf');
    } catch {
      tell('文件生成失败，请重试');
    } finally {
      set(false);
    }
  }
  return (
    <button className={'rt-btn' + (label ? ' soft' : '')} disabled={busy} onClick={save}>
      {busy ? '生成中…' : label || '下载合同 PDF'}
    </button>
  );
}
Download.propTypes = { label: P.string };
export function Done() {
  const { lease: c, home, go } = useRental();
  return (
    <>
      <Header title="在线签约" back={() => go('contracts', true)} />
      <Step step={3} />
      <Hint big icon="keys" title="双方已完成签署">
        电子合同已保存至「合同」，可随时下载。
      </Hint>
      <Panel>
        <Doc />
        <hr />
        <Row label="租赁房屋">{unit(c)}</Row>
        <Row label="租赁期限">{period(c)}</Row>
      </Panel>
      <Panel title="首期账单" right={<small>{c.payments.length ? '已支付' : '待支付'}</small>}>
        <Amounts rent={home.rent} />
      </Panel>
      <Foot>
        <Download label="下载合同" />
        <button className="rt-btn" onClick={() => go(c.payments.length ? 'rented/' + c.id : 'pay/' + c.id + '/0')}>
          {c.payments.length ? '我的租房' : '支付首期费用'}
        </button>
      </Foot>
    </>
  );
}
export function Contracts() {
  const { state, go } = useRental();
  const [tab, set] = useState('全部');
  const [q, search] = useState(null);
  const list = state.leases.filter(
    (c) => (tab === '全部' || contractState(c) === tab) && (unit(c) + c.id).includes(q?.trim() || '')
  );
  return (
    <>
      <Header
        root
        title="我的合同"
        right={
          <button aria-label="搜索合同" onClick={() => search(q === null ? '' : null)}>
            <MagnifyingGlass />
          </button>
        }
      />
      {q !== null && (
        <label className="rt-search">
          <MagnifyingGlass />
          <input placeholder="搜索小区或合同编号" autoFocus value={q} onChange={(e) => search(e.target.value)} />
        </label>
      )}
      <Tabs items={['全部', '待签署', '待付款', '履约中']} value={tab} onChange={set} />
      {list.map((c) => (
        <Panel
          key={c.id}
          title="房屋租赁合同"
          right={<span className={c.payments.length ? 'rt-status' : 'rt-status pending'}>{contractState(c)}</span>}
        >
          <hr />
          <Listing compact home={homeById(c.home)} />
          <hr />
          <Row label="合同编号">{c.id}</Row>
          <Row label="租赁期限">{period(c)}</Row>
          <div className="rt-small-actions">
            <button onClick={() => go('contract/' + c.id)}>查看合同</button>
            <button
              onClick={() =>
                go(
                  c.stage !== 'signed'
                    ? c.stage + '/' + c.id
                    : c.payments.length
                      ? 'rented/' + c.id
                      : 'pay/' + c.id + '/0'
                )
              }
            >
              {c.stage !== 'signed'
                ? c.stage === 'waiting'
                  ? '签署进度'
                  : '继续签约'
                : c.payments.length
                  ? '我的租房'
                  : '去付款'}
            </button>
          </div>
        </Panel>
      ))}
      {!list.length && <Empty>暂无相关合同</Empty>}
      <Hint icon="paper" title="电子合同归档">
        可在合同详情中查看签署记录并下载保存。
      </Hint>
      <button className="rt-text-action" onClick={() => go('list')}>
        选择房源申请签约 <CaretRight />
      </button>
    </>
  );
}
export function Contract() {
  const { lease: c, go } = useRental();
  const signed = c.stage === 'signed';
  return (
    <>
      <Header title="合同详情" />
      <Panel>
        <Doc text={signed ? '双方已签署 · PDF' : '示例合同 · 未完成签署'} />
        <hr />
        <Row label="合同编号">{c.id}</Row>
        <Row label="租赁房屋">{unit(c)}</Row>
        <Summary c={c} />
      </Panel>
      <Timeline />
      <p className="rt-note">此合同仅供演示，双方模拟签署后可下载 PDF。</p>
      <Foot>
        <button className="rt-btn soft" onClick={() => go('preview/' + c.id)}>
          预览全文
        </button>
        {signed ? (
          <Download />
        ) : (
          <button className="rt-btn" onClick={() => go(c.stage + '/' + c.id)}>
            继续签约
          </button>
        )}
      </Foot>
    </>
  );
}
