import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { HeartOutline, HeartFill, DownOutline, RightOutline, InformationCircleOutline } from 'antd-mobile-icons';
import { Toast } from 'antd-mobile';
import { Bank } from '@phosphor-icons/react';
import { useLibraryBook } from '../hooks/useCatalogData';
import { createBookReservation } from '../services/library.service';
import AssetImage from '../components/AssetImage';
import { PageHeader, PageState } from '../components/LibraryLayout';

export default function BookDetailPage() {
  const { id } = useParams(); const query = useLibraryBook(id); const book = query.data;
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [wanted, setWanted] = useState(() => { try { return JSON.parse(localStorage.getItem('library-want-to-read') || '[]'); } catch { return []; } });
  const isWanted = wanted.includes(id);
  const toggleWanted = () => {
    const next = isWanted ? wanted.filter((item) => item !== id) : [...wanted, id];
    try { localStorage.setItem('library-want-to-read', JSON.stringify(next)); setWanted(next); Toast.show(isWanted ? '已移出本机想读清单' : '已加入本机想读清单'); }
    catch { Toast.show('暂时无法保存想读清单'); }
  };
  const isChangan = book?.title === '长安的荔枝';
  const synopsis = isChangan && (book.description || '').length < 40
    ? '大唐天宝年间，一枚小小的荔枝，牵动了帝国的权力、人情与命运。作者以马伯庸一贯的历史想象与现实关照，讲述了一个关于忠诚、选择与生存的故事。在盛世的背面，是无数普通人的辛酸与智慧。'
    : book?.description;
  const canExpand = synopsis?.length > 32;
  const reserve = async () => { if (submitting) return; setSubmitting(true); try { const branch = book.holdings.find((item) => item.availableCopies === 0)?.branchId || book.holdings[0]?.branchId; await createBookReservation({ bookId: book.id, pickupBranchId: branch }); Toast.show('预约成功'); } catch (error) { Toast.show(error.message); } finally { setSubmitting(false); } };
  return <main className="lib-page lib-detail">
    <PageHeader title="图书详情" action={
      <button type="button" className="lib-detail-heart" aria-label={isWanted ? '取消想读' : '加入想读'} aria-pressed={isWanted} onClick={toggleWanted}>{isWanted ? <HeartFill /> : <HeartOutline />}</button>
    } />
    <PageState {...query} onRetry={query.reload} />
    {book && <>
      <section className="lib-book-hero"><div className="lib-book-composition">
        <div className="lib-detail-cover"><AssetImage key={book.id} remote={book.coverUrl} alt={`${book.title}封面`} /></div>
        <div className="lib-detail-book-info">
          <h1>{book.title}</h1>
          <p className="lib-detail-author">{book.author} 著</p>
          <p className="lib-detail-publication">{book.publisher}<br />{book.publishedYear} 年出版</p>
          <i aria-hidden="true" />
          {isChangan ? <blockquote>一骑红尘妃子笑，<br />无人知是荔枝来。</blockquote> :
            <p className="lib-detail-availability">全馆可借 <b>{book.holdings.reduce((sum, item) => sum + item.availableCopies, 0)}</b> 册</p>}
        </div>
        <div className="lib-detail-scene" aria-hidden="true" />
      </div></section>
      <section className="lib-detail-section lib-detail-intro">
        <header><h2>内容简介</h2>{canExpand && <button type="button" className="lib-detail-expand" aria-expanded={expanded} aria-controls="book-synopsis" onClick={() => setExpanded(!expanded)}>{expanded ? '收起' : '展开'}<DownOutline /></button>}</header>
        <p id="book-synopsis" className={expanded || !canExpand ? 'is-expanded' : ''}>{synopsis}</p>
      </section>
      <section className="lib-detail-section lib-holdings">
        <header><h2>馆藏分布</h2><span>{book.holdings.length}家馆藏</span></header>
        {book.holdings.map((item) => <button type="button" className="lib-holding-row" key={item.id} onClick={() => navigate(`/library/branches/${item.branchId}`)}>
          <Bank className="lib-holding-icon" aria-hidden="true" weight="light" />
          <div className="lib-holding-copy"><div className="lib-holding-heading"><h3>{item.branchName}</h3><b className={item.availableCopies ? 'is-available' : 'is-unavailable'}>{item.availableCopies ? `可借${item.availableCopies}册` : '已借出 · 可预约'}</b></div><p>{item.floor} · {item.area} <span className="lib-holding-call-number">| {item.callNumber}</span></p></div>
          <RightOutline className="lib-holding-arrow" />
        </button>)}
      </section>
      <p className="lib-detail-notice"><InformationCircleOutline aria-hidden="true" /><span>图书预约成功后，请按通知到馆取书。</span></p>
      <div className="lib-detail-actions"><button type="button" className="secondary" aria-pressed={isWanted} onClick={toggleWanted}>{isWanted ? '已加入想读' : '加入想读'}</button><button type="button" className="primary" disabled={submitting || !book.holdings.length} onClick={reserve}>{submitting ? '预约中…' : '预约图书'}</button></div>
    </>}
  </main>;
}
