import AppImage from '../../shared/components/AppImage';
import { useState } from 'react';
import { Heart, CheckCircle, Circle, Clock, CaretUp, CaretRight } from '@phosphor-icons/react';
import { useAuto, pic, say, toggle } from './context';
import {
  available,
  kinds,
  jobs,
  stores,
  itemOf,
  unit,
  total,
  positions,
  minutes,
  charges,
  extras,
  installing,
} from './model';
import { Top, Row, Bar, Note, Switch, Vehicle, Choices, Banner, Thumb, Hero, Contact, Upload } from './UI';
const pages = ['preferences', 'parts', 'scope', 'wheels'];
const labels = ['选择清洗偏好', '核对配件', '选择护理范围', '选择安装位置'];
const tabs = [
  ['全部洗车', '外观', '内外精洗'],
  ['保养套餐', '单项服务'],
  ['漆面护理', '内饰护理'],
  ['换胎', '检测', '补胎'],
];
const wheelLabels = ['前轮两条', '后轮两条', '全车四条'];
const pairs = [
  [0, 1],
  [2, 3],
  [0, 1, 2, 3],
];
export default function Service() {
  const { s, d, view, go, open, save, edit, close } = useAuto();
  const k = d.kind,
    a = stores[d.shop],
    item = itemOf(d),
    key = [a.id, k, d.item].join('-');
  const [tab, set] = useState(k && d.item === 2 ? 1 : 0),
    [km, mileage] = useState(String(d.car.km)),
    [source, choose] = useState(0),
    [spec, resize] = useState(d.car.spec),
    [agree, check] = useState(true);
  const price = <b className="money">¥{total(d)}</b>;
  const note = <Note>项目与价格按当前车型展示，实际以到店确认结果为准。</Note>;
  function updateCar(patch) {
    const car = { ...d.car, ...patch };
    save({ cars: s.cars.map((v) => (v.plate === car.plate ? car : v)), d: { ...d, car } });
  }
  if (view === 'fit')
    return (
      <>
        <Top>车辆适配</Top>
        <button className="full" onClick={() => go('garage', null, { pick: true })}>
          <Banner
            tag={
              <>
                当前车辆 <span className="switch-car">换车 ›</span>
              </>
            }
            title={d.car.brand}
            sub={d.car.plate}
          />
        </button>
        <section>
          <Row label="车辆年款">{d.car.year} 款</Row>
          <Row label="动力类型">{d.car.fuel}</Row>
          <Row label="轮胎规格">{spec}</Row>
        </section>
        <h3>当前行驶里程</h3>
        <section>
          <label className="between mileage">
            <input
              aria-label="当前行驶里程"
              className="km"
              inputMode="numeric"
              value={km}
              onChange={(e) => mileage(e.target.value)}
            />
            km
          </label>
          <Row label="已有保养记录" onClick={() => go('history')}>
            查看
          </Row>
        </section>
        <Note>请核对车辆和里程，具体保养项目由门店复核。</Note>
        <Bar
          action="查看保养方案"
          run={() => {
            if (!/^\d{1,7}$/.test(km)) return say('请填写正确里程');
            updateCar({ km: Number(km) });
            go('services');
          }}
        />
      </>
    );
  if (view === 'spec')
    return (
      <>
        <Top>核对轮胎规格</Top>
        <Vehicle />
        <Hero img="tire" title={source === 2 ? '到店核对' : spec} sub="请与实车胎侧信息核对" />
        <h3>确认规格来源</h3>
        <section>
          <Choices
            mode="radios"
            list={['使用车辆档案', '手动选择', '不确定规格，先到店检查']}
            value={source}
            change={(i) => {
              choose(i);
              if (!i) resize(d.car.spec);
            }}
          />
          {source === 1 && (
            <Choices
              list={['225/45 R18', '205/55 R16', '215/55 R17', '235/45 R18']}
              value={['225/45 R18', '205/55 R16', '215/55 R17', '235/45 R18'].indexOf(spec)}
              change={(i) => resize(['225/45 R18', '205/55 R16', '215/55 R17', '235/45 R18'][i])}
            />
          )}
        </section>
        <section>
          <h3>上传胎侧照片</h3>
          <Upload change={(images) => edit({ photos: images })} />
        </section>
        <Note warn>同一车型可能有多种规格，安装前请门店核实。</Note>
        <Bar
          action={source === 2 ? '预约检测' : '查看轮胎服务'}
          run={() => {
            if (source === 2) {
              edit({ item: 2 });
              go('inspection');
            } else {
              updateCar({ spec });
              go('services');
            }
          }}
        />
      </>
    );
  if (view === 'services') {
    const visible = jobs[k]
      .map((j, i) => ({ ...j, i }))
      .filter(
        (j) =>
          [
            !tab || (tab === 1 ? j.i !== 1 : j.i === 1),
            tab ? j.i === 2 : j.i !== 2,
            tab ? j.i === 2 : j.i !== 2,
            tab ? j.i === 2 : j.i !== 2,
          ][k],
      );
    return (
      <>
        <Top>{['选择洗车服务', '保养项目', '选择美容服务', '轮胎服务'][k]}</Top>
        <div className="between">
          <div>
            <strong>{a.name}</strong>
            <small>
              距离 {a.distance} m · 约 {Math.ceil(a.distance / 150)} 分钟到店
            </small>
          </div>
          <em className={a.waits[k] ? 'warn' : ''}>{a.waits[k] ? '等' + a.waits[k] + '分钟' : '免排队'}</em>
        </div>
        <Vehicle />
        <div className="between store-tabs">
          <Choices
            mode="tabs"
            list={tabs[k]}
            value={tab}
            change={(i) => {
              set(i);
              edit({
                item: [
                  [0, 0, 1],
                  [0, 2],
                  [0, 2],
                  [0, 2, 2],
                ][k][i],
                add: [],
                reason: i === 2 ? '疑似扎钉' : '胎压异常',
              });
            }}
          />
          <button className="teal" onClick={() => go(['packages', 'compare', 'cases', 'spec'][k])}>
            {['对比', '比价', '案例', '规格'][k]} <CaretRight size={13} />
          </button>
        </div>
        {visible.map((j) => (
          <button
            key={j.name}
            className="service-card panel"
            aria-pressed={d.item === j.i}
            onClick={() => edit({ item: j.i, add: [] })}
          >
            <AppImage src={pic(j.img)} alt="" />
            <div>
              <div className="between">
                <strong>{j.name}</strong>
                {j.i === d.item ? <em>已选</em> : <Circle size={20} weight="light" />}
              </div>
              <small>
                {k === 3 && j.i !== 2 ? spec + ' · ' : ''}
                {j.desc}
              </small>
              <div className="between">
                <span>
                  <b className="money">¥{j.i ? j.price : a.prices[k]}</b>
                  {k === 3 && j.i !== 2 ? ' / 条' : ''}
                </span>
                <span>
                  <Clock size={14} /> {j.duration} 分钟
                </span>
              </div>
            </div>
          </button>
        ))}
        {note}
        <Bar
          action={k === 3 && d.item === 2 ? '先到店检测' : '查看服务详情'}
          run={() => go(k === 3 && d.item === 2 ? 'inspection' : 'details')}
        >
          <b>
            {item.name} <span className="money">¥{unit(d)}</span>
          </b>
        </Bar>
      </>
    );
  }
  if (view === 'packages')
    return (
      <>
        <Top>套餐对比</Top>
        <Hero img="wash" title="选择洗车套餐" sub="按当前车型比较，含服务说明" />
        <section className="comparison">
          {jobs[0].map((j, i) => (
            <div key={i} className={d.item === i ? 'picked' : ''}>
              <b>{j.name}</b>
              <strong className="money">¥{i ? j.price : a.prices[0]}</strong>
              {['外观清洁', '内饰吸尘', '细节清洁', '水蜡养护'].map((x, n) => (
                <div key={x}>
                  <small>{x}</small>
                  {!n || (n === 3 ? i === 2 : i === 1) ? (
                    <b className="teal">包含</b>
                  ) : (
                    <span className="muted">不含</span>
                  )}
                </div>
              ))}
              {j.duration} 分钟
              <button
                className="ac-outline"
                aria-pressed={d.item === i}
                onClick={() => edit({ item: i, add: [] })}
              >
                {d.item === i ? '已选择' : '选择'}
              </button>
            </div>
          ))}
        </section>
        <Bar action={'确认' + item.name} run={() => go('details')}>
          {price}
        </Bar>
      </>
    );
  if (view === 'details')
    return (
      <>
        <Top
          right={
            <button aria-label="收藏服务" onClick={() => save({ liked: toggle(s.liked, key) })}>
              <Heart className="teal" size={24} weight={s.liked.includes(key) ? 'fill' : 'regular'} />
            </button>
          }
        >
          服务详情
        </Top>
        <Hero img={item.img} title={item.name} sub={a.name + ' · ' + kinds[k]} />
        <div className="between">
          <strong>
            <span className="money">¥{unit(d)}</span> / {installing(d) ? '条' : '次'}
          </strong>
          <em>
            <Clock size={14} /> 约 {item.duration} 分钟
          </em>
        </div>
        <Vehicle />
        <section>
          <h3>服务包含</h3>
          {installing(d) && <Row label="轮胎规格">{spec}</Row>}
          {item.work.map((t, i) => (
            <Row key={t} label={t}>
              {
                [i ? '包含' : '车身外部', i === 2 ? '已包含' : '1 项', i ? '标准施工' : '清洁、擦干', '已包含'][
                  k
                ]
              }
            </Row>
          ))}
        </section>
        <Note warn>
          {
            [
              '不包含车内深度清洁及特殊污渍处理。',
              '配件型号以实车复核为准，增项需另行确认。',
              '基础护理不包含划痕修复和补漆。',
              '图片为示意，购买前请核实车辆轮胎规格。',
            ][k]
          }
        </Note>
        {k === 2 && (
          <Row label="实拍案例" onClick={() => go('cases')}>
            查看效果
          </Row>
        )}
        <Row label={'门店评价 · ' + a.rating} onClick={() => go('reviews')}>
          查看 328 条
        </Row>
        <Bar action={labels[k]} run={() => go(k === 3 && d.item === 2 ? 'inspection' : pages[k])}>
          <Contact shop={d.shop} />
        </Bar>
      </>
    );
  if (view === 'preferences') {
    const prefs = ['日常浮尘', '雨后泥污', '特殊污渍'];
    return (
      <>
        <Top>洗车偏好</Top>
        <Vehicle />
        <h3>车辆情况</h3>
        <Choices
          list={prefs}
          value={prefs.indexOf(d.preference)}
          change={(i) => edit({ preference: prefs[i] })}
        />
        <h3>可选加购</h3>
        <section>
          {extras.map(([name, p, img], i) => (
            <Thumb
              key={name}
              name={name}
              img={img}
              sub={'加 ' + (i ? 15 : 10) + ' 分钟 · ¥' + p}
              right={
                d.add.includes(i) ? (
                  <CheckCircle className="teal" weight="fill" size={22} />
                ) : (
                  <Circle size={22} />
                )
              }
              selected={d.add.includes(i)}
              onClick={() => edit({ add: toggle(d.add, i) })}
            />
          ))}
        </section>
        <h3>服务备注</h3>
        <textarea
          maxLength={100}
          placeholder="补充清洗要求"
          value={d.note}
          onChange={(e) => edit({ note: e.target.value })}
        />
        <Note>预计用时 {minutes(d)} 分钟，未选择的服务不会计费。</Note>
        <Bar action="选择到店方式" run={() => go('arrival')}>
          {price}
        </Bar>
      </>
    );
  }
  if (view === 'parts')
    return (
      <>
        <Top>核对配件</Top>
        <Vehicle />
        <h3>本次更换</h3>
        <section>
          {charges(d).map(([name, p], i) => (
            <Thumb
              key={name}
              img={name.includes('工时') || name.includes('检查') ? 'tech' : i ? 'filter' : 'oil'}
              name={name}
              sub={
                name.includes('工时') ? '门店施工费用' : name.includes('检查') ? item.desc : '适配型号到店核对'
              }
              right={<b className="money">¥{p}</b>}
            />
          ))}
          <Row
            label="旧件处理"
            onClick={() =>
              open(
                '旧件处理',
                <Choices
                  mode="radios"
                  list={['保留给我', '门店回收']}
                  value={Number(d.old === '门店回收')}
                  change={(i) => {
                    edit({ old: i ? '门店回收' : '保留给我' });
                    close();
                  }}
                />,
              )
            }
          >
            {d.old}
          </Row>
        </section>
        <h3>施工授权</h3>
        <section>
          <Switch label="配件与车型核对一致后再施工" value={agree} change={check} />
        </section>
        <Note>任何新增项目和费用均需您再次确认。</Note>
        <Bar action="选择到店方式" disabled={!agree} run={() => go('arrival')}>
          {price}
        </Bar>
      </>
    );
  if (view === 'cases')
    return (
      <>
        <Top>实拍案例</Top>
        <Hero img="water" title={item.name} sub={a.name + ' · 近期案例'} />
        <section>
          <h3>施工过程</h3>
          <div className="photos">
            {['wipe', 'polish'].map((x, i) => (
              <button key={x} onClick={() => open('施工照片', <AppImage className="preview" src={pic(x)} alt="照片预览" loading="eager" />)}>
                <AppImage src={pic(x)} alt="施工照片" />
                {i ? '漆面养护' : '清洁准备'}
              </button>
            ))}
          </div>
          <Row label="施工门店">{a.name}</Row>
          <Row label="服务时长">约 {item.duration} 分钟</Row>
        </section>
        {note}
        <Bar action={'选择' + item.name} run={() => go('scope')}>
          {price}
        </Bar>
      </>
    );
  if (view === 'scope') {
    const scope = ['全车外漆面', '局部咨询'],
      marks = ['原有划痕', '贴有车衣', '近期补漆', '其他'];
    return (
      <>
        <Top>选择护理范围</Top>
        <Vehicle />
        <h3>护理范围</h3>
        <Choices list={scope} value={scope.indexOf(d.scope)} change={(i) => edit({ scope: scope[i] })} />
        <h3>需要注意的地方</h3>
        <Choices list={marks} value={d.marks} change={(i) => edit({ marks: toggle(d.marks, i) })} />
        <section>
          <h3>补充照片</h3>
          <Upload change={(photos) => edit({ photos })} />
          <textarea
            maxLength={100}
            value={d.note}
            placeholder="请说明位置及注意事项"
            onChange={(e) => edit({ note: e.target.value })}
          />
        </section>
        <Note warn>划痕修复不在本次护理内，到店后核对车况。</Note>
        <Bar action="选择到店方式" run={() => go('arrival')}>
          {price}
        </Bar>
      </>
    );
  }
  if (view === 'inspection') {
    const reasons = ['胎压异常', '疑似扎钉', '磨损检查', '其他'];
    return (
      <>
        <Top>轮胎检测与补胎</Top>
        <Hero img="wheel" title="先到店检测" sub="检查后再确认维修项目和费用" />
        <h3>当前情况</h3>
        <Choices
          list={reasons}
          value={reasons.indexOf(d.reason)}
          change={(i) => edit({ reason: reasons[i] })}
        />
        <section>
          <Row label="检测服务">免费</Row>
          <Row label="补胎报价">检测后确认</Row>
          <Row label="维修授权">授权后收费</Row>
        </section>
        <Note>预约仅包含检测，未确认的项目不收费。</Note>
        <Bar action="预约检测" run={() => go('arrival')}>
          {price}
        </Bar>
      </>
    );
  }
  if (view === 'wheels')
    return (
      <>
        <Top>选择安装位置</Top>
        <section>
          <Thumb img="pair" name={item.name} sub={spec} right={<b className="money">¥{unit(d)}</b>} />
        </section>
        <section>
          <div className="car-direction">
            <CaretUp weight="bold" /> 车头方向
          </div>
          <div className="wheels">
            <svg className="car-top" viewBox="0 0 120 202" aria-hidden="true">
              <path
                fill="#e3ebee"
                stroke="#b6c7cf"
                d="M16 30Q18 7 43 5Q60 3 77 5Q102 7 104 30V171Q104 196 82 198H38Q16 196 16 171Z"
              />
              <path fill="#fff" d="M19 39Q19 10 42 10L35 21ZM101 39Q101 10 78 10L85 21Z" />
              <path
                fill="#496170"
                d="M19 58Q60 39 101 58L91 87H29ZM20 64L27 88V140L20 160ZM100 64L93 88V140L100 160ZM21 164L29 143H91L99 164Q60 175 21 164Z"
              />
              <path fill="#fff" fillOpacity=".14" d="M28 55L47 50L81 87H59Z" />
              <rect x="31" y="83" width="58" height="65" rx="9" fill="#f8fbfc" stroke="#ccd9df" />
              <path d="M23 182L40 187M97 182L80 187" stroke="#e87f6d" strokeWidth="4" strokeLinecap="round" />
              {positions.map((label, i) => (
                <rect
                  key={label}
                  x={i % 2 ? 104 : 5}
                  y={i < 2 ? 30 : 139}
                  width="11"
                  height="36"
                  rx="4"
                  fill={d.wheels.includes(i) ? 'var(--teal)' : '#465762'}
                />
              ))}
            </svg>
            {positions.map((x, i) => (
              <button
                key={x}
                aria-pressed={d.wheels.includes(i)}
                onClick={() => edit({ wheels: toggle(d.wheels, i) })}
              >
                {x}
              </button>
            ))}
          </div>
          <Choices
            list={wheelLabels}
            value={pairs.findIndex((v) => v.length === d.wheels.length && v.every((i) => d.wheels.includes(i)))}
            change={(i) => edit({ wheels: pairs[i] })}
          />
          <Row label="已选位置">{d.wheels.map((i) => positions[i]).join('、') || '未选'}</Row>
          <Row label="商品小计">
            ¥{unit(d)} × {d.wheels.length}
          </Row>
          <Row label="安装及动平衡">已包含</Row>
        </section>
        <Note warn>位置和数量需与车辆实际情况一致。</Note>
        <Bar action={'确认 ' + d.wheels.length + ' 条'} disabled={!d.wheels.length} run={() => go('stock')}>
          {price}
        </Bar>
      </>
    );
  return (
    <>
      <Top>门店库存</Top>
      <section>
        <Thumb img="pair" name={item.name + ' × ' + d.wheels.length} sub={spec} right={price} />
      </section>
      <h3>选择安装门店</h3>
      {stores
        .filter((x) => x.open)
        .map((x) => ({ ...x, stock: available(s.orders, { ...d, shop: x.id }) }))
        .map((x) => (
          <button
            className="panel inventory"
            disabled={x.stock < d.wheels.length}
            key={x.id}
            aria-pressed={x.id === a.id}
            onClick={() => edit({ shop: x.id })}
          >
            <div className="between">
              <strong>{x.name}</strong>
              {x.id === a.id && <CheckCircle weight="fill" />}
            </div>
            <Row label={distanceLabel(x)}>
              {x.stock >= d.wheels.length ? '库存充足' : x.stock ? '仅剩 ' + x.stock + ' 条' : '需调货'}
            </Row>
            <div className="between">
              ¥{d.item ? item.price : x.prices[3]} / 条
              <small>{x.stock >= d.wheels.length ? '今日可安装' : '暂不可选'}</small>
            </div>
          </button>
        ))}
      <Bar
        action="选择预约时间"
        disabled={available(s.orders, d) < d.wheels.length}
        run={() => {
          edit({ queue: false });
          go('slots');
        }}
      >
        {price}
      </Bar>
    </>
  );
}
function distanceLabel(a) {
  return a.distance + ' m · ' + (a.waits[3] ? '等' + a.waits[3] + '分钟' : '免排队');
}
