import { Link, useNavigate } from 'react-router-dom';
import { AppstoreOutline, ContentOutline, LeftOutline, LoopOutline, RightOutline, ScanCodeOutline, SearchOutline } from 'antd-mobile-icons';
import { ArrowRight } from '@phosphor-icons/react';
import { useLibraryHome } from '../hooks/useCatalogData';
import AssetImage from '../components/AssetImage';
import { BottomNav, LibraryBrand, PageState } from '../components/LibraryLayout';
import { formatLibraryDateTime } from '../utils/format';
import homeHero from '../assets/home-hero-ink-approved.webp';

export default function HomePage() {
  const navigate = useNavigate();
  const query = useLibraryHome();
  const { data } = query;
  return <main className="lib-page lib-home">
    <nav className="lib-home-return" aria-label="返回应用主页"><Link to="/"><LeftOutline /><span>返回主页</span></Link></nav>
    <section className="lib-hero">
      <div className="lib-brand-row">
        <LibraryBrand />
        <p className="lib-brand-motto">阅读<br /><span>让一座城更温暖</span></p>
      </div>
      <div className="lib-hero-copy"><h1>在阅读中<br /><span>遇见更好的海安</span></h1><p>书页翻动，<br />城市也在向前。</p></div>
      <img className="lib-hero-image" src={homeHero} alt="书房光影与淡墨晕染的阅读场景" />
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
        <section className="lib-featured-book"><div className="lib-section-heading"><h2>今日一书</h2><button aria-label="查看全部馆藏" onClick={() => navigate('/library/catalog')}><span>全部</span><RightOutline className="lib-chevron" /></button></div><div className="lib-book-editorial"><AssetImage remote={data.featuredBook?.coverUrl} alt={data.featuredBook?.title || '推荐图书'} /><div className="lib-book-editorial-copy"><h3>{data.featuredBook?.title}</h3><p>{data.featuredBook?.author} 著</p></div><blockquote>{data.featuredBook?.description}</blockquote><small>01 / 365</small></div></section>
        <section className="lib-community"><button className="lib-community-visual" type="button" onClick={() => navigate('/library/reading-plan')}><AssetImage fallback="homeCommunity" alt="海安共读湖景" /><div className="lib-community-copy"><h2>海安共读</h2><p>在书中，<br />遇见同频的你</p><RightOutline className="lib-community-link-icon" aria-hidden="true" /></div></button>
          <div className="lib-event-peek"><div className="lib-event-heading"><h3>近期活动</h3><button type="button" aria-label="查看全部阅读活动" onClick={() => navigate('/library/events')}><span>全部</span><RightOutline className="lib-chevron" /></button></div>{data.events[0] && <button onClick={() => navigate(`/library/events/${data.events[0].id}`)}><AssetImage remote={data.events[0].coverUrl} alt={data.events[0].title} /><span><b>{data.events[0].title}</b><small>{formatLibraryDateTime(data.events[0].startsAt)}<br />{data.events[0].branchName}</small></span></button>}</div>
        </section>
      </div>
    </>}
    <BottomNav />
  </main>;
}
