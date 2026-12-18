import AppImage from '../../shared/components/AppImage';
import { useState } from 'react';
import P from 'prop-types';
import {
  ArrowRight,
  BowlFood,
  Bag,
  Scooter,
  Heart,
  MapPin,
  Clock,
  Circle,
  CaretDown,
  CaretRight,
  CheckCircle,
  PlusCircle,
  MinusCircle,
  Plus,
  SpeakerHigh,
  Phone,
  Check,
} from '@phosphor-icons/react';
import { useFood, pic, speak } from './context';
import { methods, meals, stores, dishes, sets, meats, veg, full, fees, names, title, slots } from './model';
import { Top, SearchField, Note, Row, Steps, Options, Count, Banner, DishStrip } from './UI';
const icons = [BowlFood, Bag, Scooter];
export function Stores() {
  const { d, edit, back, s } = useFood();
  const [index, choose] = useState(d.store),
    [q, search] = useState('');
  const matches = stores
    .map(([name, address, distance], id) => ({ name, address, distance, id }))
    .filter(({ name, address }) => (name + address).includes(q.trim()));
  return (
    <div className="xf-stores">
      <Top>选择食堂</Top>
      <SearchField placeholder="搜索食堂名称或街道" value={q} change={search} />
      <Banner
        tag={index === d.store ? '当前食堂' : '已选食堂'}
        art="store"
        sub={(s.care ? '营业中 · ' : '营业中 · 距您 ') + stores[index][2]}
      >
        {stores[index][0]}
      </Banner>
      <div className="spread store-heading">
        <h3>{q.trim() ? '搜索结果' : '附近食堂'}</h3>
        <span aria-live="polite">共 {matches.length} 家</span>
      </div>
      {matches.map(({ name, address, distance, id }) => (
        <button
          className="xf-card full store-option"
          aria-pressed={id === index}
          onClick={() => choose(id)}
          key={name}
        >
          <span className="spread">
            <span>
              <strong>{name}</strong>
              <span className="store-address">{address}</span>
            </span>
            {id === index ? <CheckCircle weight="fill" size={23} className="red" /> : <Circle size={23} />}
          </span>
          <span className="store-meta">
            <em>供应午餐、晚餐</em>
            <span>
              <Clock size={16} />
              11:00 – 19:00
            </span>
            <span>{distance}</span>
          </span>
        </button>
      ))}
      {!matches.length && <Note>没有找到相关食堂，请换个关键词。</Note>}
      <footer>
        <button
          className="primary"
          onClick={() => {
            edit({ store: index });
            back();
          }}
        >
          确认选择
        </button>
      </footer>
    </div>
  );
}
export function DateSheet({ time = false }) {
  const { d, edit, close } = useFood();
  const [day, setDay] = useState(d.day),
    [meal, pick] = useState(d.meal),
    [slot, select] = useState(d.slot);
  return (
    <>
      <Options
        grid
        list={['今天 12月18日', '明天 12月19日']}
        value={day}
        change={(v) => {
          setDay(v);
          if (!v && !slot) select(1);
        }}
      />
      {time ? (
        <>
          <strong>
            {meals[meal]} · {d.mode === 2 ? '送达' : '取餐'}时段
          </strong>
          <div className={'xf-times' + (d.mode ? ' range' : '')}>
            {slots(d).map((t, i) => (
              <button key={t} disabled={!day && !i} aria-pressed={slot === i} onClick={() => select(i)}>
                {!day && !i ? t.slice(0, 5) + ' 已满' : t}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <Row label="早餐 07:00 – 09:00">暂不供应</Row>
          <Options list={['午餐 11:00 – 13:00', '晚餐 17:00 – 19:00']} value={meal} change={pick} />
        </>
      )}
      <Note warm>
        本机演示使用 12 月 18 日的示例排期。{time ? '请按预约时间用餐。' : '切换餐次后会保留已选菜品。'}
      </Note>
      <button
        className="primary"
        onClick={() => {
          edit({ day, meal, slot });
          close();
        }}
      >
        {time ? '确认时间' : '查看' + meals[meal] + '菜单'}
      </button>
    </>
  );
}
DateSheet.propTypes = { time: P.bool };
function Extras() {
  const { d, edit, close } = useFood();
  const [rice, set] = useState(d.rice),
    [soup, add] = useState(d.soup);
  return (
    <>
      <Row
        label={
          <span className="line">
            <AppImage src={pic('rice')} alt="" />
            白米饭
          </span>
        }
      >
        套餐含 1 份
      </Row>
      <Options
        grid
        list={['正常饭量', '少饭']}
        value={rice === '正常饭量' ? 0 : 1}
        change={(i) => set(i ? '少饭' : '正常饭量')}
      />
      <div className="spread">
        <div className="line">
          <AppImage src={pic('soup')} alt="" />
          <div>
            紫菜蛋汤<small>加购 ¥2 / 份</small>
          </div>
        </div>
        <Count min={0} value={soup} change={add} />
      </div>
      <Note>按需取餐，减少浪费。</Note>
      <button
        className="primary"
        onClick={() => {
          edit({ rice, soup });
          close();
        }}
      >
        确认，保留餐盘
      </button>
    </>
  );
}
function SetDetail({ index }) {
  const { edit, go } = useFood(),
    [qty, change] = useState(1);
  const meal = sets[index];
  return (
    <>
      <AppImage className="xf-cover" src={pic(meal.items[0])} alt={meal.title} />
      <div className="spread">
        <h2>{meal.title}</h2>
        <strong className="price">¥{meal.price}</strong>
      </div>
      <p>{names(meal)}，含一份米饭。</p>
      <DishStrip items={[...meal.items, 'rice']} />
      <div className="spread">
        购买份数
        <Count value={qty} change={change} />
      </div>
      <button
        className="primary"
        onClick={() => {
          edit({ set: index, items: meal.items, qty });
          go('cart');
        }}
      >
        选好了，去核对
      </button>
    </>
  );
}
SetDetail.propTypes = { index: P.number };
function Reader() {
  const { s, close } = useFood(),
    [i, index] = useState(0),
    [reading, toggle] = useState(false);
  const meal = sets[i];
  function play(v) {
    const m = sets[v];
    speak(m.title + '，' + m.price + '元。' + names(m) + '，含一份米饭。', s.speed);
    toggle(true);
  }
  return (
    <>
      <small>
        第 {i + 1} 份，共 {sets.length} 份
      </small>
      <div className="spread">
        <h2>{meal.title}</h2>
        <strong className="price">¥{meal.price}</strong>
      </div>
      <p>{names(meal)}，含一份米饭。</p>
      <div className="xf-wave" aria-hidden="true">
        {[6, 14, 24, 12, 32, 18, 8, 16, 28, 12, 20, 34, 14, 8, 22, 12, 6].map((height, j) => (
          <i key={j} style={{ height }} />
        ))}
      </div>
      <div className="line">
        <button
          className="xf-outline"
          onClick={() => {
            if (reading && window.speechSynthesis?.speaking) {
              window.speechSynthesis.cancel();
              toggle(false);
            } else play(i);
          }}
        >
          {reading ? '停止朗读' : '开始朗读'}
        </button>
        <button
          className="xf-outline"
          onClick={() => {
            const j = (i + 1) % sets.length;
            index(j);
            play(j);
          }}
        >
          听下一份
        </button>
      </div>
      <button className="primary" onClick={close}>
        我选好了
      </button>
    </>
  );
}
export function Contact({ store }) {
  const { close, info } = useFood();
  return (
    <>
      <Banner art="store" tag="幸福食堂" sub="07:00 – 19:00">
        {stores[store][0]}
      </Banner>
      <p>请告诉工作人员需要的菜品、份数和用餐方式。</p>
      <button
        className="primary"
        onClick={() => info('模拟通话', '已进入食堂电话订餐演示，不会拨打真实电话。')}
      >
        <Phone /> 拨打食堂电话
      </button>
      <button className="xf-outline" onClick={close}>
        返回
      </button>
    </>
  );
}
Contact.propTypes = { store: P.number };
export function CareDialog() {
  const { s, save, go, close } = useFood();
  const off = s.care;
  return (
    <>
      {!off && (
        <>
          <AppImage className="xf-cover" src={pic('meal')} alt="" />
          {['放大文字和按钮，减少操作步骤', '分步选餐，可朗读菜单和取餐号', '保留已选菜品和补贴信息'].map(
            (t) => (
              <p className="line" key={t}>
                <CheckCircle size={19} weight="fill" className="red" />
                {t}
              </p>
            ),
          )}
        </>
      )}
      <Note>切换后已选菜品、订单与补贴记录都会保留。</Note>
      <button
        className="primary"
        onClick={() => {
          save({ care: !off });
          go('', {}, true);
        }}
      >
        {off ? '切回普通模式' : '开启关怀模式'}
      </button>
      {off && (
        <button className="xf-outline" onClick={close}>
          继续使用关怀模式
        </button>
      )}
    </>
  );
}
export function Home() {
  const { s, d, open, go, edit, close, params } = useFood();
  const [cat, setCat] = useState(0);
  const [fixed, setFixed] = useState(params.fixed ?? d.set >= 0);
  const hasMeat = !!d.items[0],
    missing = 3 - d.items.length;
  function choose(k) {
    const selected = d.items.includes(k);
    if (meats.includes(k)) edit({ set: -1, items: [selected ? null : k, ...d.items.slice(1)] });
    else if (selected) edit({ set: -1, items: d.items.filter((a) => a !== k) });
    else if (missing) edit({ set: -1, items: [...d.items, k] });
    else
      open(
        '选择要替换的素菜',
        <Options
          list={d.items.slice(1).map((x) => dishes[x][0])}
          change={(i) => {
            edit({ items: d.items.map((v, j) => (j === i + 1 ? k : v)), set: -1 });
            close();
          }}
        />,
      );
  }
  function detail(k) {
    const [name, ingredients, taste, risk] = dishes[k];
    open(
      '菜品详情',
      <>
        <AppImage className="xf-cover" src={pic(k)} alt={name} />
        <div className="spread">
          <h2>{name}</h2>
          <em>{cat ? '素菜' : '荤菜'}</em>
        </div>
        <Row label="主要食材">{ingredients}</Row>
        <Row label="口味">{taste}</Row>
        <Row label="过敏原提示">{risk}</Row>
        <button
          className="primary"
          onClick={() => {
            close();
            if (!d.items.includes(k)) choose(k);
          }}
        >
          {d.items.includes(k) ? '已选入餐盘' : '加入餐盘'}
        </button>
      </>,
    );
  }
  const date = (
    <button className="date" onClick={() => open('选择用餐时间', <DateSheet />)}>
      {d.day ? '明天' : '今天'}
      {meals[d.meal]}
      <CaretDown />
    </button>
  );
  const list = sets.map((m, i) => (
    <button key={m.title} className="xf-card package" onClick={() => open('套餐详情', <SetDetail index={i} />)}>
      <AppImage src={pic(m.items[0])} alt="" />
      <div>
        <div className="spread">
          <strong>{m.title}</strong>
          {!s.care && <em>{m.tag}</em>}
        </div>
        <small>{names(m).split('、').slice(1).join('、')}、米饭</small>
        <div className="spread">
          <strong className="price">¥{m.price}</strong>
          <span className="mini">选这份</span>
        </div>
      </div>
    </button>
  ));
  return (
    <div className="xf-home">
      <div className="spread">
        <AppImage className="brand" src={pic('brand')} alt="幸福食堂" />
        <button
          className="xf-outline"
          onClick={() => open(s.care ? '切回普通模式？' : '开启关怀模式', <CareDialog />, s.care)}
        >
          <Heart size={20} />
          {s.care ? '退出关怀' : '关怀模式'}
        </button>
      </div>
      <div className="spread locator">
        <button onClick={() => go('store')}>
          <MapPin className="red" weight="fill" />
          {stores[d.store][0]}
          <CaretDown />
        </button>
        <button className="green" onClick={() => go(s.care ? 'benefit/1' : 'benefits')}>
          助老补贴
          <CaretRight />
        </button>
      </div>
      <div className="modes">
        {methods.map((a, i) => {
          const Icon = icons[i];
          return (
            <button key={a} aria-pressed={d.mode === i} onClick={() => edit({ mode: i, slot: i ? 2 : 3 })}>
              <Icon size={24} />
              {a}
            </button>
          );
        })}
      </div>
      {s.care ? (
        <>
          <div className="spread care-menu">
            {date}
            <button className="read-menu" onClick={() => open('朗读菜单', <Reader />)}>
              <SpeakerHigh size={22} />
              读菜单
            </button>
          </div>
          <div className="care-packages">{list.slice(0, 2)}</div>
          <button className="xf-outline" onClick={() => go('method')}>
            自己配餐 <span>¥15 / 份</span> <ArrowRight size={22} />
          </button>
          <Row label="预约就餐时间" onClick={() => open('预约时间', <DateSheet time />)}>
            {slots(d)[d.slot]}
          </Row>
          <div className="spread care-tools">
            <button onClick={() => open('电话订餐', <Contact store={d.store} />)}>
              <Phone size={21} />
              电话订餐
            </button>
            <button className="red" onClick={() => go('care')}>
              关怀设置 <CaretRight />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="spread menu-tabs">
            <button aria-pressed={!fixed} onClick={() => setFixed(false)}>
              自选配餐
            </button>
            <button aria-pressed={fixed} onClick={() => setFixed(true)}>
              固定套餐
            </button>
            {date}
          </div>
          {fixed ? (
            <>
              {list}
              <Note>套餐已含米饭，结算时可按需加汤。</Note>
            </>
          ) : (
            <>
              <div className="spread rule">
                <span>选 1 荤 2 素，含米饭</span>
                <b className="red">
                  ¥<strong>15</strong> / 份
                </b>
              </div>
              <div className="xf-menu">
                <aside>
                  {['荤菜', '素菜', '主食', '汤品'].map((t, i) => (
                    <button
                      aria-pressed={i === cat}
                      key={t}
                      onClick={() => (i < 2 ? setCat(i) : open('主食与汤品', <Extras />))}
                    >
                      <span>{t}</span>
                    </button>
                  ))}
                </aside>
                {(cat ? veg : meats).map((k) => {
                  const selected = d.items.includes(k);
                  return (
                    <article key={k} className={selected ? 'chosen' : ''}>
                      <button className="photo" aria-label={dishes[k][0] + '详情'} onClick={() => detail(k)}>
                        <AppImage src={pic(k)} alt="" />
                      </button>
                      <button className="spread" aria-pressed={selected} onClick={() => choose(k)}>
                        {dishes[k][0]}
                        {selected ? <CheckCircle weight="fill" /> : <PlusCircle />}
                      </button>
                    </article>
                  );
                })}
              </div>
              <div className="spread tray-title">
                <h2>我的餐盘</h2>
                <span className="green">
                  {!hasMeat ? (
                    '还差 1 份荤菜'
                  ) : missing ? (
                    <>
                      还差 <strong className="red">{missing}</strong> 份素菜
                    </>
                  ) : (
                    '已选齐 1 荤 2 素'
                  )}
                </span>
              </div>
              <div className="tray">
                {[0, 1, 2].map((i) => {
                  const k = d.items[i];
                  return k ? (
                    <button key={k} aria-label={'移除' + dishes[k][0]} onClick={() => choose(k)}>
                      <AppImage src={pic(k)} alt="" />
                      <MinusCircle weight="fill" />
                    </button>
                  ) : (
                    <button key={i} onClick={() => setCat(i ? 1 : 0)}>
                      <span>
                        <Plus size={23} />
                        {i ? '选素菜' : '选荤菜'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                className="primary next"
                onClick={() => {
                  if (full(d)) {
                    if (d.set !== -1) edit({ set: -1 });
                    go('cart');
                  } else setCat(hasMeat ? 1 : 0);
                }}
              >
                {full(d) ? '确认配餐' : !hasMeat ? '选择荤菜' : cat ? '继续选素菜' : '下一步，选素菜'}{' '}
                <ArrowRight size={24} />
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
export function CareSteps() {
  const { d, view, edit, go, open, close } = useFood();
  if (view === 'method')
    return (
      <>
        <Top>选择用餐方式</Top>
        <Banner art="store" tag={stores[d.store][0]} sub={(d.day ? '明天' : '今天') + meals[d.meal]}>
          在哪里吃？
        </Banner>
        <div className="care-methods">
          {icons.map((Icon, i) => (
            <button
              key={methods[i]}
              className="xf-card line"
              aria-pressed={d.mode === i}
              onClick={() => edit({ mode: i, slot: i ? 2 : 3 })}
            >
              <Icon size={31} className="red" />
              <span>
                <strong>{methods[i]}</strong>
                <small>{['到食堂取餐后用餐', '按约定时间到店取餐', '送到家中'][i]}</small>
              </span>
              {d.mode === i ? (
                <CheckCircle size={24} weight="fill" />
              ) : (
                <Circle className="muted" size={24} weight="light" />
              )}
            </button>
          ))}
        </div>
        <Note>可随时切换用餐方式。</Note>
        <footer>
          <button className="primary" onClick={() => go('meat')}>
            下一步，选餐
          </button>
        </footer>
      </>
    );
  const meat = view === 'meat';
  return (
    <>
      <Top>自选配餐</Top>
      <Steps steps={['选荤菜', '选素菜', '核对餐盘']} index={meat ? 0 : 1} />
      <div className="spread">
        <h2>选择 {meat ? '1 份荤菜' : '2 份素菜'}</h2>
        <strong className="price">¥15</strong>
      </div>
      {(meat ? meats : veg).map((k) => (
        <button
          key={k}
          className="xf-card package"
          aria-pressed={d.items.includes(k)}
          onClick={() => {
            if (meat) edit({ items: [k, ...d.items.slice(1)], set: -1 });
            else if (d.items.includes(k)) edit({ items: d.items.filter((a) => a !== k), set: -1 });
            else if (d.items.length < 3) edit({ items: [...d.items, k], set: -1 });
            else
              open(
                '选择要替换的素菜',
                <Options
                  list={d.items.slice(1).map((x) => dishes[x][0])}
                  change={(i) => {
                    edit({ items: d.items.map((v, j) => (j === i + 1 ? k : v)), set: -1 });
                    close();
                  }}
                />,
              );
          }}
        >
          <AppImage src={pic(k)} alt="" />
          <div>
            <strong>{dishes[k][0]}</strong>
            <small>{dishes[k][2]}</small>
          </div>
          {d.items.includes(k) ? (
            <CheckCircle weight="fill" size={26} />
          ) : (
            <span className="xf-outline">选择</span>
          )}
        </button>
      ))}
      <Note>每份含 1 荤、2 素和米饭。</Note>
      <footer>
        <button
          className="primary"
          disabled={meat ? !d.items[0] : !full(d)}
          onClick={() => go(meat ? 'veg' : 'cart')}
        >
          {meat ? '下一步，选素菜' : '下一步，核对餐盘'}
        </button>
      </footer>
    </>
  );
}
function Replace() {
  const { d, edit, close } = useFood(),
    [pick, select] = useState(0);
  const alternatives = veg.filter((k) => !d.items.includes(k));
  return (
    <>
      <p>番茄炒蛋已售罄，请换一份素菜。</p>
      <Options list={alternatives.map((k) => dishes[k][0])} value={pick} change={select} />
      <Note>更换后套餐价格不变。</Note>
      <button
        className="primary"
        onClick={() => {
          edit({ items: d.items.map((k) => (k === 'egg' ? alternatives[pick] : k)) });
          close();
        }}
      >
        换成{dishes[alternatives[pick]][0]}
      </button>
    </>
  );
}
export function Cart() {
  const { s, d, open, edit, go } = useFood();
  return (
    <>
      <Top>{s.care ? '核对餐盘' : '我的餐盘'}</Top>
      <div className="spread">
        <h3 className="line">
          <MapPin size={19} className="red" />
          {stores[d.store][0]}
        </h3>
        <em>
          {meals[d.meal]} · {methods[d.mode]}
        </em>
      </div>
      <section className="xf-card cart-meal">
        <div className="spread">
          <strong>{s.care && d.set < 0 ? '自选配餐' : title(d)}</strong>
          <button className="red" onClick={() => go(s.care ? 'meat' : '')}>
            修改配餐 <CaretRight />
          </button>
        </div>
        {s.care ? (
          <>
            <div className="tray">
              {d.items.map((k) => (
                <AppImage key={k} src={pic(k)} alt={dishes[k][0]} />
              ))}
            </div>
            <Row label="荤菜">{dishes[d.items[0]][0]}</Row>
            <Row label="素菜">
              {d.items
                .slice(1)
                .map((k) => dishes[k][0])
                .join('、')}
            </Row>
            <Row label="主食">白米饭{d.rice === '少饭' ? '（少饭）' : ' 1 份'}</Row>
          </>
        ) : (
          <>
            <DishStrip items={[...d.items, 'rice']} />
            <p>
              {names(d)}、白米饭{d.rice === '少饭' ? '（少饭）' : ''}
            </p>
          </>
        )}
        <div className="spread">
          <b className="price">¥{fees({ ...d, soup: 0, extra: 0 }).food}</b>
          <Count value={d.qty} change={(qty) => edit({ qty })} />
        </div>
      </section>
      <h3 className="xf-heading">再加一点</h3>
      <div className="line">
        {['soup', 'extra'].map((k, i) => (
          <section className="xf-card addon" key={k}>
            <AppImage src={pic(i ? 'rice' : 'soup')} alt="" />
            <strong>{i ? '白米饭' : '紫菜蛋汤'}</strong>
            <div className="spread">
              <b className="red">¥{2 - i}</b>
              <Count min={0} value={d[k]} change={(v) => edit({ [k]: v })} />
            </div>
          </section>
        ))}
      </div>
      <Note>助老补贴将在确认订单时计算。</Note>
      <footer>
        <b>
          共 {d.qty} 份 <span className="price">¥{fees(d).food}</span>
        </b>
        <button
          className="primary"
          onClick={() =>
            d.meal === 1 && d.items.includes('egg') ? open('售罄换菜', <Replace />) : go('checkout')
          }
        >
          {s.care ? '确认餐盘' : '去结算'} <Check />
        </button>
      </footer>
    </>
  );
}
