import { startTransition, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams, Navigate } from 'react-router-dom';
import { Rental, tell } from './context';
import { initial, blank, homeById, updateList } from './data';
import { Sheet, Nav, Choice } from './UI';
import { Home, Search, City, Results, MapPage, Detail, Album, Collections } from './Explore';
import { Booking, Visit, Visits, Me, Messages } from './Account';
import {
  Apply,
  Fees,
  Verify,
  Verified,
  Review,
  Preview,
  Sign,
  Code,
  Waiting,
  Done,
  Contracts,
  Contract,
} from './Lease';
import { Payment, Receipt, MyRental, Bills, Repair, Progress, Renew, Leave, RepairList } from './After';
import useSessionStore from '../../shared/auth/sessionStore';
import './rental.css';

const main = { '': Home, list: Results, contracts: Contracts, messages: Messages, me: Me };
const general = {
  ...main,
  search: Search,
  city: City,
  map: MapPage,
  favorites: Collections,
  history: Collections,
  visits: Visits,
};
const listings = { detail: Detail, album: Album, book: Booking, apply: Apply, fees: Fees };
const stages = {
  verify: Verify,
  verified: Verified,
  review: Review,
  sign: Sign,
  code: Code,
  waiting: Waiting,
  done: Done,
};
const leased = { rented: MyRental, bills: Bills, repair: Repair, renew: Renew, leave: Leave, repairs: RepairList };
const contracts = { ...leased, ...stages, contract: Contract, preview: Preview, pay: Payment, receipt: Receipt };
const pages = { ...general, ...listings, ...contracts, visit: Visit, progress: Progress };
const root = '/rental';
function load(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Array.isArray(saved.leases)) return saved;
  } catch {
    tell('本机记录无法读取，已加载演示数据');
  }
  return initial();
}

export default function RentalApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const [view, id, index] = useParams()['*'].split('/');
  const user = useSessionStore((s) => s.user?.id);
  const key = 'rental.v1.' + (user || 'demo');
  const [state, setState] = useState(() => load(key));
  const [filters, setFilters] = useState(blank);
  const [draft, setDraft] = useState(null);
  const [modal, setModal] = useState(null);
  const signature = useRef(null);
  const Page = Object.hasOwn(pages, view) && pages[view];
  const lease = state.leases.find((c) => c.id === id);
  const home = homeById(lease?.home || id);
  const active = state.leases.find((c) => c.payments.length);
  function go(path = '', replace = false) {
    setModal(null);
    navigate(root + (path ? '/' + path : ''), { replace, state: { inside: true } });
  }
  function prev() {
    if (location.state?.inside) navigate(-1);
    else go('', true);
  }
  useEffect(() => {
    setModal(null);
    document.title = '海安租房';
  }, [location.key]);
  function save(changes, notice) {
    const next = { ...state, ...changes };
    if (notice) next.messages = [notice, ...state.messages];
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      tell('本机空间不足，未保存，请清理空间后重试');
      return false;
    }
    setState(next);
    return true;
  }
  function putLease(c, path, notice) {
    // Keep the route guard from seeing the new stage on the previous screen.
    startTransition(() => {
      if (save({ leases: updateList(state.leases, c) }, notice)) go(path, true);
    });
  }
  const open = (title, body) => setModal({ title, body });
  const close = () => setModal(null);
  const choose = (title, items, value, onSelect, disabled) =>
    open(title, <Choice items={items} value={value} choose={onSelect} disabled={disabled} />);
  const info = (title, text) =>
    open(
      title,
      <>
        <p>{text}</p>
        <button className="rt-btn" onClick={close}>
          我知道了
        </button>
      </>
    );
  const confirm = (title, text, action, label = '确认') =>
    open(
      title,
      <>
        <p>{text}</p>
        <div className="rt-actions">
          <button className="rt-btn soft" onClick={close}>
            取消
          </button>
          <button
            className="rt-btn"
            onClick={() => {
              close();
              action();
            }}
          >
            {label}
          </button>
        </div>
      </>
    );
  const contact = (title = '联系管家') =>
    open(
      title,
      <>
        <p>陈管家 · 海安租房服务中心</p>
        <p>演示咨询，可查看常见问题或预约看房。</p>
        {['如何预约看房？', '如何签订合同？', '如何报修？'].map((q, i) => (
          <button
            className="rt-option"
            key={q}
            onClick={() =>
              info(
                q,
                [
                  '进入房源详情，选择预约看房，确认日期和时段。可在我的预约中改约或取消。',
                  '在房源详情选择申请签约，确认租期和费用后，根据提示完成模拟核验和签署。',
                  '进入我的租房，选择维修报事，填写问题和上门时间。',
                ][i]
              )
            }
          >
            {q}
          </button>
        ))}
      </>
    );
  if (!Page || (Object.hasOwn(listings, view) && !home) || (Object.hasOwn(contracts, view) && !lease))
    return <Navigate replace to={root} />;
  if (lease) {
    const signed = lease.stage === 'signed';
    const resume = '/rental/' + (signed ? 'contract' : lease.stage) + '/' + id;
    if (
      (Object.hasOwn(stages, view) &&
        view !== (signed ? 'done' : lease.stage) &&
        !(view === 'code' && lease.stage === 'sign' && signature.current?.id === id)) ||
      (Object.hasOwn(leased, view) && !lease.payments.length) ||
      (view === 'pay' &&
        (!signed || Number(index) !== lease.payments.length || Number(index) >= lease.months / 3)) ||
      (view === 'receipt' && !lease.payments[Number(index)])
    )
      return <Navigate replace to={resume} />;
  }
  const context = {
    view,
    id,
    index: Number(index),
    state,
    save,
    go,
    prev,
    filters,
    setFilters,
    draft,
    setDraft,
    home,
    lease,
    active,
    putLease,
    signature,
    open,
    close,
    choose,
    info,
    confirm,
    contact,
  };
  return (
    <Rental.Provider value={context}>
      <div className="rt">
        <Page key={location.key} />
        {Object.hasOwn(main, view) && <Nav />}
        {modal && <Sheet modal={modal} close={close} />}
      </div>
    </Rental.Provider>
  );
}
