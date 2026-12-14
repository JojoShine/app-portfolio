import PageHeader from '../components/PageHeader';
import { useCallback, useState } from 'react';
import { DatePicker } from 'antd-mobile';
import { SearchOutline, CalendarOutline } from 'antd-mobile-icons';
import { listVerifications } from '../services/verification.service';
import { useCouponData } from '../hooks/useCouponData';
import { ShorelineFooter } from '../components/Artwork';
import Sheet from '../components/Sheet';
import CouponValue from '../components/CouponValue';
import RecordRows from '../components/RecordRows';
import DataState from '../components/DataState';
export default function RecordsPage() {
  const storeId = sessionStorage.getItem('coupon-store') || 'store-1';
  const state = useCouponData(useCallback(() => listVerifications(storeId), [storeId]));
  const [period, setPeriod] = useState('今日');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dateField, setDateField] = useState(null);
  const rows = state.data?.filter((item) => {
    const date = new Date(item.createdAt); const today = new Date(); today.setHours(0, 0, 0, 0);
    if (period === '今日' && date < today) return false;
    if (period === '本周') { today.setDate(today.getDate() - (today.getDay() + 6) % 7); if (date < today) return false; }
    if (period === '自定义' && ((from && date < new Date(`${from}T00:00:00`)) || (to && date > new Date(`${to}T23:59:59`)))) return false;
    return `${item.user}${item.id}${item.code || ''}${item.coupon.name}`.includes(search);
  });
  return <div className="cv-records"><PageHeader title="核销记录" back="/coupon/merchant" scenic /><div className="cv-page-padding"><div className="cv-record-periods">{['今日', '本周', '自定义'].map((item) => <button key={item} aria-pressed={period === item} onClick={() => setPeriod(item)}>{item}</button>)}</div>{period === '自定义' && <div className="cv-date-range">{[['from', '开始日期', from], ['to', '结束日期', to]].map(([field, label, value]) => <button key={field} type="button" aria-label={`${label}：${value || '请选择'}`} onClick={() => setDateField(field)}><span>{label}</span><strong>{value || '请选择日期'}</strong><CalendarOutline /></button>)}</div>}{dateField && <DatePicker visible precision="day" title={dateField === 'from' ? '选择开始日期' : '选择结束日期'} confirmText="确定" cancelText="取消" className="cv-record-date-picker" min={dateField === 'to' && from ? new Date(`${from}T00:00:00`) : new Date(2020, 0, 1)} max={dateField === 'from' && to ? new Date(`${to}T00:00:00`) : new Date()} value={(from || to) ? new Date(`${(dateField === 'from' ? from : to) || (dateField === 'from' ? to : from)}T00:00:00`) : new Date()} onClose={() => setDateField(null)} onConfirm={(date) => { const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; if (dateField === 'from') setFrom(value); else setTo(value); }} renderLabel={(type, value) => `${value}${{ year: '年', month: '月', day: '日' }[type] || ''}`} />}<label className="cv-record-search"><SearchOutline /><input type="search" aria-label="搜索核销记录" placeholder="搜索券名、券码或用户" value={search} onChange={(event) => setSearch(event.target.value)} /></label><header className="cv-record-date"><h2>{period === '自定义' ? '核销明细' : period + '核销'}</h2><span>{rows && `共 ${rows.length} 笔`}</span></header><DataState {...state} />{rows && <RecordRows records={rows} onSelect={setSelected} />}{rows?.length === 0 && <p className="cv-empty">未找到核销记录</p>}</div><ShorelineFooter />{selected && <Sheet title="核销详情" onClose={() => setSelected(null)} className="cv-record-detail"><div className="cv-record-detail-ticket"><h2>{selected.coupon.name}</h2><CouponValue coupon={selected.coupon} /></div><dl>{[['用户', selected.user], ['所属门店', selected.store.name], ['核销时间', new Date(selected.createdAt).toLocaleString('zh-CN')], ['券码序列号', selected.id], ['核销方式', selected.method], ['操作人员', '演示核销员']].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><ShorelineFooter /></Sheet>}</div>;
}
