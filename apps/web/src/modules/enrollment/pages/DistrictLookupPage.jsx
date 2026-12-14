import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DownOutline, InformationCircleOutline, LeftOutline, SearchOutline } from 'antd-mobile-icons';
import { DistrictMap } from '../components/DistrictMap';
import { showEnrollmentToast } from '../components/feedback';
import { matchedRegion, orderSchools } from '../domain/district';
import enrollmentService from '../services';
import useEnrollmentStore from '../store/enrollmentStore';

export const DistrictLookupPage = () => {
  const year = useEnrollmentStore((state) => state.seasonYear);
  const [address, setAddress] = useState('');
  const [query, setQuery] = useState({});
  const [regions, setRegions] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState('');

  useEffect(() => {
    let active = true;
    const lookup = async () => {
      let regionId = query.regionId;
      let data = await enrollmentService.searchDistrict(query);
      if (!active) return;
      setRegions(data.regions);
      if (!query.keyword && !regionId && data.regions.length) {
        regionId = data.regions[0].id;
        data = await enrollmentService.searchDistrict({ regionId });
        if (!active) return;
      }
      const schools = orderSchools(data.schools);
      setExpanded((schools.find(({ stage }) => stage === 'primary') || schools[0])?.id);
      setResult({ ...data, schools, regionId: regionId || matchedRegion(schools) });
    };
    lookup().catch((err) => {
      if (active) setError(err.message || '学区查询失败');
    });
    return () => { active = false; };
  }, [query]);

  const search = (next) => {
    setError('');
    setResult(null);
    setAddress(next.keyword || '');
    setQuery(next);
  };

  const submit = (event) => {
    event.preventDefault();
    const keyword = address.trim();
    if (keyword.length < 2) {
      showEnrollmentToast({ content: '请输入至少 2 个字的小区、道路或地址' });
      return;
    }
    search({ keyword });
  };

  const selected = regions.find(({ id }) => id === result?.regionId);
  const demo = regions.length > 0 && regions.every(({ name }) => name.endsWith('（演示）'));
  return (
    <div className="enrollment-page district-lookup-page">
      <header className="district-nav">
        <Link to="/enrollment"><LeftOutline />返回</Link><strong>查学区</strong>
      </header>
      <section className="district-hero">
        <p>{year} · 入学服务</p>
        <h1>学区查询</h1>
      </section>
      <main className="enrollment-content">
        <form className="district-search" role="search" onSubmit={submit}>
          <SearchOutline aria-hidden="true" />
          <input type="search" aria-label="小区、道路或地址" placeholder="输入小区、道路或地址"
            maxLength={500} value={address} onChange={(event) => setAddress(event.target.value)} />
          <button type="submit">查询</button>
        </form>
        {selected && <DistrictMap key={selected.id} region={selected} />}
        {regions.length > 0 && <div className="district-tabs" role="group" aria-label="选择学区">
          <span>{demo ? '演示学区' : '选择学区'}</span>
          {regions.map(({ id, name, description }) => (
            <button key={id} type="button" title={description} aria-pressed={selected?.id === id}
              onClick={() => search({ regionId: id })}>{demo ? name.replace(/（演示）$/, '') : name}</button>
          ))}
        </div>}
        {error ? <div className="district-message" role="alert">
          {error}<button type="button" onClick={() => search({ ...query })}>重新查询</button>
        </div> : !result ? <p className="district-message" role="status">正在查询学区…</p> :
          <section className="district-results">
            <h2>{query.keyword ? '可能对应的学校' : '学区内学校'}<span role="status">共 {result.schools.length} 所学校</span></h2>
            {query.keyword && <p className="district-match">按招生范围和学校地址匹配“{query.keyword}”</p>}
            {result.schools.length ? <div className="district-schools">
              {result.schools.map(({ id, name, scopeSummary, address: schoolAddress }) => {
                const open = expanded === id;
                return <article key={id}>
                  <h3><button type="button" aria-expanded={open} aria-controls={`school-${id}`}
                    onClick={() => setExpanded(open ? '' : id)}>{name}<DownOutline aria-hidden="true" /></button></h3>
                  <dl hidden={!open} id={`school-${id}`}>
                    <div><dt>招生范围</dt><dd>{scopeSummary || '待公布'}</dd></div>
                    <div><dt>学校地址</dt><dd>{schoolAddress || '待公布'}</dd></div>
                  </dl>
                </article>;
              })}
            </div> : <p className="district-message">{query.keyword ? '未找到匹配学校，请尝试小区名或道路名。' : '暂无学区学校信息。'}</p>}
            <p className="district-notice"><InformationCircleOutline />{result.notice}</p>
          </section>}
      </main>
    </div>
  );
};
