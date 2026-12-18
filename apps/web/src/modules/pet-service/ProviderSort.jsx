import P from 'prop-types';
import { useState } from 'react';
import { usePaw } from './context';
import { selectProviders } from './model';
import { Icon, Check } from './UI';

const menu = [
  ['recommended', '综合推荐', '综合推荐'],
  ['cheap', '价格从低到高', '低价优先'],
  ['premium', '价格从高到低', '高价优先'],
];
const quick = [
  ['near', '距离最近'],
  ['rating', '评分优先'],
];

function Filters({ filters, providers, price, apply }) {
  const [draft, setDraft] = useState(filters);
  const count = selectProviders(providers, 'recommended', draft, price).length;
  return (
    <>
      <fieldset>
        <legend>服务距离</legend>
        <div className="paw-ranges">
          {[
            [0, '不限'],
            [1000, '1 km 内'],
            [1500, '1.5 km 内'],
          ].map(([value, text]) => (
            <button
              key={value}
              aria-pressed={(draft.radius || 0) === value}
              onClick={() => setDraft({ ...draft, radius: value })}
            >
              {text}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>其他条件</legend>
        {[
          ['topRated', '4.9 分及以上'],
          ['budget', '不高于推荐价（¥' + price + '）'],
        ].map(([key, label]) => (
          <button
            className="between option"
            key={key}
            aria-pressed={!!draft[key]}
            onClick={() => setDraft({ ...draft, [key]: !draft[key] })}
          >
            {label}
            <Check on={!!draft[key]} />
          </button>
        ))}
      </fieldset>
      <div className="paw-sheet-actions">
        <button className="paw-outline" onClick={() => setDraft({})}>
          重置
        </button>
        <button className="primary grow" onClick={() => apply(draft)}>
          查看结果（{count}）
        </button>
      </div>
    </>
  );
}
Filters.propTypes = {
  filters: P.object.isRequired,
  providers: P.array.isRequired,
  price: P.number.isRequired,
  apply: P.func.isRequired,
};

export default function ProviderSort({ sort, filters, providers, price, change }) {
  const { open, sheetTitle } = usePaw();
  const active = quick.findIndex(([key]) => key === sort) + 1;
  const current = menu.find(([key]) => key === sort);
  const count = Object.values(filters).filter(Boolean).length;
  const sortMenu = () =>
    open(
      '排序方式',
      menu.map(([key, label]) => (
        <button
          className="between option"
          key={key}
          aria-pressed={key === sort}
          onClick={() => change({ sort: key })}
        >
          {label}
          <Check on={key === sort} />
        </button>
      )),
    );
  return (
    <div className="paw-sort">
      <div role="group" aria-label="服务排序" style={{ '--active': active }}>
        <button
          aria-haspopup="dialog"
          aria-expanded={sheetTitle === '排序方式'}
          aria-pressed={active === 0}
          onClick={sortMenu}
        >
          {current?.[2] || '综合推荐'}
          <Icon name="down" size={13} />
        </button>
        {quick.map(([key, label]) => (
          <button key={key} aria-pressed={sort === key} onClick={() => change({ sort: key })}>
            {label}
          </button>
        ))}
      </div>
      <button
        className="paw-filter"
        aria-haspopup="dialog"
        aria-expanded={sheetTitle === '筛选服务'}
        aria-pressed={count > 0}
        onClick={() =>
          open(
            '筛选服务',
            <Filters
              filters={filters}
              providers={providers}
              price={price}
              apply={(value) => change({ filters: value })}
            />,
          )
        }
      >
        筛选{count ? <span aria-label={'已选' + count + '项'}>{count}</span> : <Icon name="filter" size={16} />}
      </button>
    </div>
  );
}
ProviderSort.propTypes = {
  sort: P.string.isRequired,
  filters: P.object.isRequired,
  providers: P.array.isRequired,
  price: P.number.isRequired,
  change: P.func.isRequired,
};
