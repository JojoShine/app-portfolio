import { useEffect, useMemo, useState } from 'react';
import { Popup, Radio } from 'antd-mobile';
import { ContentOutline, CloseCircleFill, DownOutline, RightOutline, SearchOutline } from 'antd-mobile-icons';
import { ArrowRight } from '@phosphor-icons/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLibraryBooks, useLibraryBranches } from '../hooks/useCatalogData';
import { updateCatalogParams } from '../utils/catalogFilters';
import AssetImage from '../components/AssetImage';
import { LibraryBrand, PageState } from '../components/LibraryLayout';

const availabilityOptions = [
  { value: '', label: '全部状态' },
  { value: 'available', label: '可借' },
  { value: 'unavailable', label: '暂不可借' },
];
const sortOptions = [
  { value: 'relevance', label: '按相关性' },
  { value: 'popular', label: '按热度' },
  { value: 'newest', label: '按出版时间' },
];

export default function CatalogPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(params.get('q') || '');
  const [activeFilter, setActiveFilter] = useState('');
  const category = params.get('category') || '';
  const branchId = params.get('branchId') || '';
  const availability = params.get('availability') || '';
  const sort = params.get('sort') || 'relevance';
  const branchesQuery = useLibraryBranches();
  const query = useLibraryBooks(params.size ? {
    q: params.get('q') || undefined,
    category: category || undefined,
    branchId: branchId || undefined,
    availability: availability || undefined,
    sort,
  } : null, [params.toString()]);

  const branchOptions = useMemo(() => [
    { value: '', label: '全部分馆' },
    ...(branchesQuery.data || []).map((branch) => ({ value: branch.id, label: branch.name })),
  ], [branchesQuery.data]);
  const filters = {
    branch: { title: '选择分馆', value: branchId, param: 'branchId', options: branchOptions },
    availability: { title: '馆藏状态', value: availability, param: 'availability', options: availabilityOptions },
    sort: { title: '排序方式', value: sort, param: 'sort', options: sortOptions },
  };
  const openedFilter = filters[activeFilter];
  const branchLabel = branchId
    ? branchOptions.find((option) => option.value === branchId)?.label || '分馆'
    : '分馆';
  const availabilityLabel = availabilityOptions.find((option) => option.value === availability)?.label || '全部状态';
  const sortLabel = sortOptions.find((option) => option.value === sort)?.label || sortOptions[0].label;

  const updateParams = (updates) => setParams((current) => updateCatalogParams(current, updates));
  const submit = (event) => { event.preventDefault(); updateParams({ q: term.trim() }); };
  const clearSearch = () => { setTerm(''); updateParams({ q: '' }); };
  const chooseCategory = (value) => updateParams({ category: value });
  const chooseFilter = (value) => {
    updateParams({ [openedFilter.param]: value });
    setActiveFilter('');
  };

  useEffect(() => setTerm(params.get('q') || ''), [params]);

  return <main className="lib-page lib-catalog">
    <header className="lib-catalog-head lib-river">
      <LibraryBrand />
      <div className="lib-catalog-title"><h1>馆藏</h1><p>在书中，遇见更大的江海</p></div>
    </header>
    <form className="lib-search-form" data-has-query={Boolean(term)} onSubmit={submit}>
      <SearchOutline />
      <input value={term} onChange={(event) => setTerm(event.target.value)} placeholder="搜索书名、作者或 ISBN" aria-label="搜索书名、作者或 ISBN" />
      {term && <button className="lib-search-clear" type="button" aria-label="清空搜索" onClick={clearSearch}><CloseCircleFill /></button>}
      <button className="lib-search-submit" type="submit" aria-label="搜索"><ArrowRight aria-hidden="true" /></button>
    </form>
    <div className="lib-filters">
      <div className="lib-category-row">
        <button type="button" className={!category ? 'is-active' : ''} onClick={() => chooseCategory('')}>全部</button>
        <button type="button" className={category === '文学' ? 'is-active' : ''} onClick={() => chooseCategory('文学')}>文学</button>
        <button type="button" className={category === '少儿阅读' ? 'is-active' : ''} onClick={() => chooseCategory('少儿阅读')}>少儿</button>
        <button type="button" className={category === '地方文献' ? 'is-active' : ''} onClick={() => chooseCategory('地方文献')}>地方文献</button>
      </div>
      <div className="lib-catalog-filter-row"><button className="lib-filter-button" type="button" data-filtered={Boolean(branchId)} aria-haspopup="dialog" aria-expanded={activeFilter === 'branch'} onClick={() => setActiveFilter('branch')}><span>{branchLabel}</span><DownOutline /></button>
      <button className="lib-filter-button" type="button" data-filtered={Boolean(availability)} aria-haspopup="dialog" aria-expanded={activeFilter === 'availability'} onClick={() => setActiveFilter('availability')}><span>{availabilityLabel}</span><DownOutline /></button>
      <button className="lib-filter-button" type="button" data-filtered={sort !== 'relevance'} aria-haspopup="dialog" aria-expanded={activeFilter === 'sort'} onClick={() => setActiveFilter('sort')}><span>{sortLabel}</span><DownOutline /></button></div>
    </div>
    <PageState loading={query.loading && !query.data} error={query.error} onRetry={query.reload} />
    {query.data && <section className="lib-book-list" aria-busy={query.loading}>
      <div className="lib-result-count"><p>共 <b>{query.data.total}</b> 条馆藏</p></div>
      {!query.loading && !query.error && query.data.items.length === 0 && <section className="lib-personal-empty" role="status">
        <ContentOutline aria-hidden="true" /><h2>没有找到相符的图书</h2>
        <p>试试其他书名、作者或筛选条件。</p>
        {params.size > 0 && <button type="button" onClick={() => setParams({})}>查看全部馆藏</button>}
      </section>}
      {query.data.items.map((book) => <button key={book.id} className="lib-book-row" onClick={() => navigate(`/library/books/${book.id}`)}>
        <div className="lib-book-cover"><AssetImage remote={book.coverUrl} fallback="humanWorld" alt={`${book.title}封面`} /></div>
        <span className="lib-catalog-book-copy"><span className="lib-catalog-book-heading"><h2>{book.title}</h2><b className={book.availableCopies ? 'is-available' : 'is-unavailable'}>{book.availableCopies ? <>可借 <em>{book.availableCopies}</em> 册</> : '已借出 · 可预约'}</b></span><p>{book.author} 著</p><p className="lib-book-summary">{book.description}</p></span>
        <RightOutline className="lib-book-row-arrow" />
      </button>)}
    </section>}
    <Popup visible={Boolean(openedFilter)} position="bottom" closeOnMaskClick destroyOnClose onClose={() => setActiveFilter('')} bodyClassName="lib-catalog-filter-sheet" getContainer={() => document.querySelector('.library-app')}>
      {openedFilter && <section role="dialog" aria-modal="true" aria-label={openedFilter.title}>
        <header><h2>{openedFilter.title}</h2><button type="button" onClick={() => setActiveFilter('')}>取消</button></header>
        <Radio.Group value={openedFilter.value} onChange={chooseFilter}>
          {openedFilter.options.map((option) => <Radio key={option.value || 'all'} value={option.value} block>{option.label}</Radio>)}
        </Radio.Group>
      </section>}
    </Popup>
  </main>;
}
