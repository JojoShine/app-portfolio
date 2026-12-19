import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import useSessionStore from '../../shared/auth/sessionStore';
import { QuoteContext, read, request } from './context';
import { defaultSettings, newDraft } from './model';
import Inputs from './Inputs';
import { Result, Sheet } from './UI';
import { Capture, Chat, Conversation, Review, Rules } from './Intake';
import { Detail, Edit, Confirm, Versions, History, Settings, Copy } from './Quotes';
import { Preview, Share, Customer } from './Delivery';
import './style.css';

const screens = {
  home: Capture, chat: Chat, log: Conversation, review: Review, rules: Rules, inputs: Inputs, settings: Settings,
  history: History, detail: Detail, edit: Edit, confirm: Confirm, versions: Versions, copy: Copy,
  preview: Preview, share: Share, customer: Customer,
};

export default function QuoteApp() {
  const location = useLocation();
  const visitor = location.pathname.endsWith('/share');
  const user = useSessionStore(store => store.user?.id) || 'demo';
  const prefix = 'ai-quote.v1.' + user;
  const [settings, setSettings] = useState(() => ({ ...defaultSettings, ...read(prefix + '.settings', {}) }));
  const [drafts, setDrafts] = useState(() => read(prefix + '.drafts', []));
  const [draft, setDraft] = useState(newDraft);
  const [versions, setVersions] = useState([]);
  const [stack, setStack] = useState([{ page: visitor ? 'customer' : location.pathname.endsWith('/history') ? 'history' : 'home' }]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const pending = useRef(false);
  const current = stack.at(-1);
  const { page } = current;
  const Page = screens[page];
  const open = (page, params = {}) => setStack(old => [...old, { page, ...params }]);
  const home = () => setStack([{ page: 'home' }]);
  const jump = (page, params = {}) => setStack([{ page: 'home' }, { page, ...params }]);
  const back = () => stack.length > 1 ? setStack(old => old.slice(0, -1)) : home();

  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  useEffect(() => {
    if (!['history', 'versions', 'detail', 'share'].includes(page)) return;
    let active = true;
    function refresh() {
      request('/versions').then(rows => { if (active) setVersions(rows); })
        .catch(err => { if (active) setError(err.message); });
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => { active = false; window.removeEventListener('focus', refresh); };
  }, [page]);

  async function run(label, fn) {
    if (pending.current) return;
    pending.current = true;
    setBusy(label);
    try { await fn(); return true; } catch (err) { setError(err.message); }
    finally { pending.current = false; setBusy(''); }
  }
  function storeDrafts(next) {
    localStorage.setItem(prefix + '.drafts', JSON.stringify(next));
    setDrafts(next);
  }
  function update(next, force = false) {
    const value = { ...next, updated: Date.now() };
    setDraft(value);
    if (settings.autoSave || force) storeDrafts([value, ...drafts.filter(d => d.project !== value.project)]);
  }
  function saveSettings(value) {
    localStorage.setItem(prefix + '.settings', JSON.stringify(value));
    setSettings(value);
  }
  function save(data, base, reason) {
    return run('正在核对报价明细', async () => {
      const { project, name, client, scope, exclude, days, delivery, issuer, validity, terms, lines } = data;
      const saved = await request('/versions', {
        project, base, reason, data: { name, client, scope, exclude, days, delivery, issuer, validity, terms, lines },
      });
      setVersions([saved, ...versions]);
      storeDrafts(drafts.filter(d => d.project !== data.project));
      jump('detail', { quote: saved, created: !base });
    });
  }
  const quote = current.quote;
  const q = quote && (versions.find(v => v.project === quote.project && v.version === quote.version) || quote);
  const history = q ? versions.filter(v => v.project === q.project) : [];
  const context = { current, q, history, draft, drafts, versions, settings, saveSettings, open, back,
    update, setDraft, jump, home, save, run, setError };
  return <QuoteContext.Provider value={context}>
    <div className="aq">
      <Page key={visitor ? location.hash : page + stack.length} />
      {busy && <div role="status" className="aq-wait"><Result title={busy}>请稍候</Result></div>}
      {error && <Sheet title="操作未完成" close={() => setError('')}><p>{error}</p>
        <button className="aq-main" onClick={() => setError('')}>返回检查</button></Sheet>}
    </div>
  </QuoteContext.Provider>;
}
