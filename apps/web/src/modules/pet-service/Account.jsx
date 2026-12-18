import P from 'prop-types';
import { useState } from 'react';
import { usePaw, tell } from './context';
import { Pet, Head, Photo, Bar, Icon, Product, Line, Tabs, Check, DateField } from './UI';
import { pets, age, label, weekday, shift, dayKey, timespan, kinds } from './model';

export function Me() {
  const { pet, state, go, save, choosePet, editPet } = usePaw();
  const options = [
    ['cal', '照护日历', 'calendar'],
    ['pin', '常用地址', 'addresses'],
    ['heart', '我的收藏', 'favorites'],
    ['chat', '联系客服', 'support'],
    ['settings', '设置', 'settings'],
  ];
  return (
    <>
      <div className="nature intro row gap profile-top">
        <Photo id={pet.image} round size={62} />
        <div className="grow">
          <h1>{pet.name}的铲屎官</h1>
          <small>138 **** 5628</small>
        </div>
        <button className="paw-bell" aria-label="照护提醒" onClick={() => go('calendar')}>
          <Icon name="bell" size={22} />
        </button>
      </div>
      <div className="content stack">
        <section className="panel stack">
          <div className="between">
            <h3>我的宠物</h3>
            <button className="link" onClick={() => choosePet()}>
              管理 <Icon name="next" size={15} />
            </button>
          </div>
          <div className="paw-pet-grid">
            {state.pets.map((p) => (
              <button
                key={p.id}
                aria-current={pet.id === p.id ? 'true' : undefined}
                onClick={() => {
                  if (save({ current: p.id })) go('profile');
                }}
              >
                <span className="paw-portrait">
                  <Photo id={p.image} round />
                  {pet.id === p.id && <Check on />}
                </span>
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.breed}</small>
                  <small>{age(p.birth)}</small>
                </span>
              </button>
            ))}
            {state.pets.length % 2 === 1 && (
              <button className="paw-add-pet" onClick={() => editPet()}>
                <Icon name="plus" size={18} />
                添加宠物
              </button>
            )}
          </div>
        </section>
        <section className="panel stack">
          <div className="between">
            <h3>我的订单</h3>
            <button className="link" onClick={() => go('orders')}>
              全部订单 <Icon name="next" size={15} />
            </button>
          </div>
          <div className="paw-steps">
            {['待服务', '进行中', '待评价', '售后'].map((t, i) => (
              <button key={t} onClick={() => go('orders', false, { tab: i + 1 })}>
                <span>
                  <Icon name={['clock', 'paw', 'edit', 'chat'][i]} size={23} />
                </span>
                {t}
              </button>
            ))}
          </div>
        </section>
        <section className="panel">
          {options.map(([icon, title, path]) => (
            <button key={title} className="option row gap" onClick={() => go(path)}>
              <Icon name={icon} />
              <span className="grow">{title}</span>
              <Icon name="next" size={15} />
            </button>
          ))}
        </section>
      </div>
    </>
  );
}
export function PetForm({ existing, done }) {
  const [form, set] = useState(
    existing || {
      name: '',
      species: '猫',
      breed: '',
      sex: '妹妹',
      birth: shift(-365),
      hair: '短毛',
      weight: '',
      likes: '',
      note: '',
    },
  );
  const change = (key, val) => set({ ...form, [key]: val });
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.breed.trim()) return tell('请填写昵称和品种');
        done({
          ...form,
          id: existing?.id || crypto.randomUUID(),
          image: pets.find((p) => p.species === form.species).image,
          name: form.name.trim(),
          breed: form.breed.trim(),
        });
      }}
    >
      {!existing && (
        <Tabs
          items={['猫咪', '狗狗']}
          value={form.species === '猫' ? 0 : 1}
          select={(i) => change('species', i ? '狗' : '猫')}
        />
      )}
      {Object.entries({
        name: '昵称',
        breed: '品种',
        birth: '生日',
        sex: '性别',
        weight: '体重 (kg)',
        hair: '毛发类型',
        likes: '偏好标签',
        note: '照护说明',
      }).map(([key, t]) =>
        key === 'birth' ? (
          <DateField
            key={key}
            label={t}
            value={form.birth}
            min="1980-01-01"
            max={shift(0)}
            onChange={(birth) => change(key, birth)}
          />
        ) : key === 'sex' || key === 'hair' ? (
          <div className="row gap" key={key}>
            <span>{t}</span>
            <div className="paw-ranges grow" role="group" aria-label={t}>
              {(key === 'sex' ? ['妹妹', '弟弟'] : ['短毛', '长毛']).map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={form[key] === option}
                  onClick={() => change(key, option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <label key={key} className="row gap">
            <span>{t}</span>
            <input
              className="grow"
              value={form[key]}
              required={!['likes', 'note'].includes(key)}
              type={key === 'weight' ? 'number' : 'text'}
              min={key === 'weight' ? 0.1 : undefined}
              max={key === 'weight' ? 150 : undefined}
              step={key === 'weight' ? 0.1 : 1}
              maxLength={key === 'name' ? 10 : 40}
              placeholder={key === 'likes' ? '用空格分隔' : '请输入' + t}
              onChange={(e) => change(key, e.target.value)}
            />
          </label>
        ),
      )}
      <div className="paw-sheet-actions">
        <button className="primary grow">保存档案</button>
      </div>
    </form>
  );
}
export function Profile() {
  const { state, pet, editPet, choosePet, go } = usePaw();
  const history = state.orders.filter((o) => o.pet.id === pet.id && o.status !== '售后');
  return (
    <>
      <div className="nature">
        <Head
          right={
            <button aria-label="编辑档案" onClick={() => editPet(pet)}>
              <Icon name="edit" />
            </button>
          }
        >
          宠物档案
        </Head>
        <div className="stack center avatar">
          <Photo id={pet.image} size={74} round />
          <h2>{pet.name}</h2>
          <p>
            {pet.breed} · {age(pet.birth)}
          </p>
        </div>
      </div>
      <div className="content stack">
        <section className="panel stack">
          <h3>基础信息</h3>
          {Object.entries({
            生日: pet.birth.slice(0, 4) + '年' + label(pet.birth),
            性别: pet.sex,
            体重: pet.weight + ' kg',
            毛发类型: pet.hair,
          }).map(([k, v]) => (
            <Line key={k} label={k}>
              {v}
            </Line>
          ))}
        </section>
        <section className="panel stack">
          <h3>照护偏好</h3>
          <div className="row wrap">
            {pet.likes
              .split(' ')
              .filter(Boolean)
              .map((t, i) => (
                <span className="tag" key={i}>
                  {t}
                </span>
              ))}
          </div>
          <p>{pet.note || '暂未填写'}</p>
        </section>
        <section className="panel stack">
          <div className="between">
            <h3>照护记录</h3>
            <button className="link" onClick={() => go('calendar')}>
              查看日历 <Icon name="next" size={15} />
            </button>
          </div>
          {history.map((o) => (
            <button className="paw-record" key={o.id} onClick={() => go('order/' + o.id)}>
              <Product order={o} price={false} caption={timespan(o) + ' · ' + o.offer.store} />
            </button>
          ))}
          {!history.length && <small>暂无照护记录</small>}
        </section>
      </div>
      <Bar>
        <button className="primary grow" onClick={() => choosePet()}>
          切换宠物
        </button>
      </Bar>
    </>
  );
}
export function Calendar() {
  const { state, pet: active, params, go, save, choosePet, open, close } = usePaw();
  const [petId, select] = useState(params.petId || active.id);
  const pet = state.pets.find((p) => p.id === petId) || active;
  const orders = state.orders.filter((o) => o.pet.id === pet.id && o.status !== '售后');
  const reminders = state.reminders.filter((r) => r.petId === pet.id);
  const [day, pick] = useState(params.day || orders[0]?.day || shift(0));
  const first = day.slice(0, 8) + '01';
  const [year, month] = day.split('-').map(Number);
  const move = (n) => pick(dayKey(new Date(year, month - 1 + n, 1)));
  const offset = (new Date(first + 'T12:00').getDay() + 6) % 7;
  const onDay = (o, date) => o.day === date || (o.kind === 'board' && o.day < date && date <= o.end);
  function add() {
    open(
      '添加照护提醒',
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.target);
          const title = data.get('title').trim(),
            dt = data.get('day');
          if (!title) return tell('请填写提醒内容');
          if (
            save({
              reminders: [...state.reminders, { id: crypto.randomUUID(), petId: pet.id, title, day: dt }],
            })
          ) {
            pick(dt);
            close();
          }
        }}
      >
        <label className="row gap">
          <span>提醒内容</span>
          <input className="grow" name="title" placeholder="请输入提醒内容" required maxLength={32} />
        </label>
        <DateField label="提醒日期" name="day" value={day < shift(0) ? shift(0) : day} min={shift(0)} />
        <small>仅显示在本机日历和首页。</small>
        <button className="primary">保存提醒</button>
      </form>,
    );
  }
  const records = orders.filter((o) => onDay(o, day)),
    tasks = reminders.filter((r) => r.day === day);
  return (
    <>
      <Head
        right={
          <button aria-label="添加提醒" onClick={add}>
            <Icon name="plus" size={22} />
          </button>
        }
      >
        照护日历
      </Head>
      <div className="content stack">
        <Pet
          pet={pet}
          change={() =>
            choosePet((p) => {
              select(p.id);
              save({ current: p.id });
            }, pet)
          }
        />
        <div className="panel stack">
          <div className="row gap">
            <h2 className="grow">
              {year} 年 {month} 月
            </h2>
            <button aria-label="上个月" onClick={() => move(-1)}>
              <Icon name="back" />
            </button>
            <button aria-label="下个月" onClick={() => move(1)}>
              <Icon name="next" />
            </button>
          </div>
          <div className="paw-month">
            {Array.from('一二三四五六日').map((t) => (
              <small key={t}>{t}</small>
            ))}
            {Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) => shift(i, first)).map(
              (dt, i) => (
                <button
                  key={dt}
                  style={!i ? { gridColumnStart: offset + 1 } : undefined}
                  aria-pressed={dt === day}
                  className={
                    orders.some((o) => onDay(o, dt)) || reminders.some((r) => r.day === dt) ? 'has' : ''
                  }
                  onClick={() => pick(dt)}
                >
                  {i + 1}
                </button>
              ),
            )}
          </div>
        </div>
        <h3>
          {label(day)} · {weekday(day)}
        </h3>
        <section className="panel stack">
          {records.map((o) => (
            <button key={o.id} className="between" onClick={() => go('order/' + o.id)}>
              <Product
                order={o}
                price={false}
                caption={kinds[o.kind].name + ' · ' + o.time + ' · ' + o.offer.store}
              />
              <Icon name="next" />
            </button>
          ))}
          {tasks.map((r) => (
            <Line key={r.id} label={r.title}>
              <button
                className="link"
                onClick={() => save({ reminders: state.reminders.filter((x) => x.id !== r.id) })}
              >
                完成提醒
              </button>
            </Line>
          ))}
          {!records.length && !tasks.length && <small>当天暂无照护安排</small>}
        </section>
      </div>
      <Bar>
        <button className="primary grow" onClick={add}>
          添加照护提醒
        </button>
      </Bar>
    </>
  );
}
PetForm.propTypes = { existing: P.object, done: P.func.isRequired };
