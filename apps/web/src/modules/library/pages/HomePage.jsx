import { useNavigate } from 'react-router-dom';
import { AppstoreOutline, ContentOutline, LoopOutline, RightOutline, ScanCodeOutline, SearchOutline } from 'antd-mobile-icons';
import { ArrowRight } from '@phosphor-icons/react';
import wordmark from '../assets/home-wordmark.webp';
import { useLibraryHome } from '../hooks/useCatalogData';
import AssetImage from '../components/AssetImage';
import { LibraryBrand, PageState } from '../components/LibraryLayout';
import { formatLibraryDateTime } from '../utils/format';

export default function HomePage() {
  const navigate = useNavigate();
  const query = useLibraryHome();
  const { data } = query;
  return <main className="lib-page lib-home">
    <section className="lib-hero lib-river">
      <div className="lib-brand-row">
        <LibraryBrand wordmark={wordmark} />
      </div>
      <div className="lib-hero-copy"><h1>在阅读中<br /><span>遇见更好的海安</span></h1><p>书页翻动，<br />城市也在向前。</p></div>
      <button className="lib-search-entry" type="button" onClick={() => navigate('/library/catalog')}><SearchOutline /><span>搜索书名、作者或 ISBN</span><ArrowRight className="lib-search-arrow" /></button>
    </section>
    <section className="lib-quick" aria-label="快捷服务">
      <button onClick={() => navigate('/library/profile?readerCode=1')}><ScanCodeOutline /><span>借阅码</span></button>
      <button onClick={() => navigate('/library/services')}><ContentOutline /><span>我的借阅</span></button>
      <button onClick={() => navigate('/library/services')}><LoopOutline /><span>图书续借</span></button>
      <button onClick={() => navigate('/library/seats')}><AppstoreOutline /><span>座位预约</span></button>
    </section>
    <PageState {...query} onRetry={query.reload} />
    {data && <>
      <button className="lib-reminder" type="button" onClick={() => navigate('/library/services')}>
        <span className="lib-reminder-book"><AssetImage remote={data.books[1]?.coverUrl} alt="长安的荔枝封面" /></span>
        <span className="lib-reminder-copy"><b>《长安的荔枝》 <span className="lib-reminder-due"><em>3</em> 天后到期</span></b><small>阅读持续发生，美好从不缺席。</small><span className="lib-reminder-callno">D 895.6/2877</span></span>
        <span className="lib-reminder-ticket"><span>借阅提醒</span><RightOutline /></span>
      </button>
      <div className="lib-home-grid">
        <section className="lib-featured-book">
          <div className="lib-section-heading">
            <h2>今日一书</h2>
            <button type="button" aria-label="查看全部馆藏" onClick={() => navigate('/library/catalog')}>
              全部<RightOutline className="lib-chevron" />
            </button>
          </div>
          {data.featuredBook && <div className="lib-book-editorial">
            <AssetImage remote={data.featuredBook.coverUrl} alt={data.featuredBook.title} />
            <div className="lib-book-editorial-copy">
              <h3>{data.featuredBook.title}</h3>
              <p>{data.featuredBook.author} 著</p>
              <blockquote>{data.featuredBook.description}</blockquote>
            </div>
          </div>}
        </section>
        <button className="lib-community-visual" type="button" onClick={() => navigate('/library/reading-plan')}>
          <AssetImage fallback="homeCommunity" alt="" />
          <span className="lib-community-copy">
            <strong>海安共读</strong>
            <span>在书中，遇见同频的你</span>
          </span>
        </button>
        <section className="lib-event-peek">
          <div className="lib-section-heading">
            <h2>近期活动</h2>
            <button type="button" aria-label="查看全部阅读活动" onClick={() => navigate('/library/events')}>
              全部<RightOutline className="lib-chevron" />
            </button>
          </div>
          {data.events[0] && <button type="button" onClick={() => navigate(`/library/events/${data.events[0].id}`)}>
            <AssetImage remote={data.events[0].coverUrl} alt="" />
            <span>
              <b>{data.events[0].title}</b>
              <small>{formatLibraryDateTime(data.events[0].startsAt)}{data.events[0].branchName && <> · {data.events[0].branchName}</>}</small>
            </span>
            <RightOutline className="lib-chevron" />
          </button>}
        </section>
      </div>
    </>}
  </main>;
}
