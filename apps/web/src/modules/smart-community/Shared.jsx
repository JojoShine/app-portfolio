import P from 'prop-types';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CaretLeft, CaretRight, CaretDown, Check, MagnifyingGlass, Bell, Camera, Tray, X } from '@phosphor-icons/react';
import { useCommunity, art, labels, toast } from './model';

export function Header({ title, action, scene = 'view', children, mode = '' }) {
  const back = useNavigate();
  const { go } = useCommunity();
  return (
    <header className={'y-header ' + mode}>
      {scene && <img className={'y-scene ' + scene} src={art(scene)} alt="" />}
      <div className="y-top">
        {mode === 'main' ? (
          <h1>{title}</h1>
        ) : (
          <>
            <button
              type="button"
              aria-label="返回"
              onClick={() => (window.history.state?.idx > 0 ? back(-1) : go('', true))}
            >
              <CaretLeft size={24} />
            </button>
            <h1>{title}</h1>
          </>
        )}
        <div className="y-action">{action}</div>
      </div>
      {children}
    </header>
  );
}
Header.propTypes = { title: P.string, action: P.node, scene: P.string, children: P.node, mode: P.string };

export function EstateList({ names, value, onChange }) {
  const { state } = useCommunity();
  return (
    <div className="y-estates">
      {names.map((name) => (
        <button key={name} type="button" aria-pressed={name === value} onClick={() => onChange(name)}>
          <img src={art('house')} alt="" />
          <span><b>{name}</b><small>{state.homes[name] || '未认证'}</small></span>
          {name === value && <Check weight="bold" />}
        </button>
      ))}
    </div>
  );
}
EstateList.propTypes = { names: P.array.isRequired, value: P.string.isRequired, onChange: P.func.isRequired };

export function EstatePicker() {
  const { estate, state, go, save, close } = useCommunity();
  function select(name) {
    if (estate !== name) {
      if (!save({}, { estate: name })) return;
      toast('已切换至' + name);
    }
    close();
  }
  return (
    <>
      <EstateList names={Object.keys(state.homes)} value={estate} onChange={select} />
      <button type="button" className="y-outline" onClick={() => go('switch')}>
        <MagnifyingGlass /> 查找或加入其他小区
      </button>
    </>
  );
}

export function Estate() {
  const { estate, chooseEstate } = useCommunity();
  return (
    <button type="button" className="y-inline y-switch-estate" aria-haspopup="dialog" onClick={chooseEstate}>
      {estate}
      <CaretDown className="y-caret" weight="bold" aria-hidden="true" />
    </button>
  );
}
export function Inbox() {
  const { unread, go } = useCommunity();
  const count = unread.length;
  return (
    <button className="y-inbox" aria-label={'消息中心，' + count + '条未读'} onClick={() => go('messages')}>
      <Bell size={24} />
      {count > 0 && <i />}
    </button>
  );
}
export function Grid({ items, onChoose, selected, names, columns = 4 }) {
  const { go } = useCommunity();
  return (
    <div className="y-grid" style={{ gridTemplateColumns: 'repeat(' + columns + ',minmax(0,1fr))' }}>
      {items.map((key, i) => (
        <button
          type="button"
          key={key}
          className={selected === key ? 'active' : ''}
          aria-pressed={selected === undefined ? undefined : selected === key}
          onClick={() => (onChoose ? onChoose(key, i) : go(key))}
        >
          <img src={art(key === 'bill' ? 'bills' : key)} alt="" />
          <span>{names?.[i] || labels[key]}</span>
        </button>
      ))}
    </div>
  );
}
Grid.propTypes = {
  items: P.array.isRequired,
  onChoose: P.func,
  selected: P.string,
  names: P.array,
  columns: P.number,
};

export function Tabs({ items, value, onChange, mode = '' }) {
  return (
    <div className={'y-tabs ' + mode}>
      {items.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === value}
          className={name === value ? 'active' : ''}
          onClick={() => onChange(name)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
Tabs.propTypes = { items: P.array.isRequired, value: P.string, onChange: P.func, mode: P.string };
export function Search({ placeholder, value, onChange }) {
  const field = useRef();
  return (
    <div className="y-search">
      <MagnifyingGlass size={20} />
      <input ref={field} type="search" aria-label={placeholder} placeholder={placeholder}
        value={value} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" aria-label="清空搜索" onClick={() => { onChange(''); field.current.focus(); }}>
          <X weight="bold" />
        </button>
      )}
    </div>
  );
}
Search.propTypes = { placeholder: P.string, value: P.string, onChange: P.func };

export function Row({ icon, label, children, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="y-row" onClick={onClick} {...(onClick ? { type: 'button' } : {})}>
      {typeof icon === 'string' ? <img src={art(icon)} alt="" /> : icon}
      <span>{label}</span>
      <div>{children}</div>
      {onClick && <CaretRight color="#78817c" />}
    </Tag>
  );
}
Row.propTypes = { icon: P.node, label: P.node, children: P.node, onClick: P.func };
export function Empty({ children = '暂无记录' }) {
  return <p className="y-empty"><Tray aria-hidden="true" />{children}</p>;
}
Empty.propTypes = { children: P.node };

export function Picture({ src, alt }) {
  const image = <img src={art(src)} alt={alt} />;
  // The two sample thumbnails include a remove icon in their top edge.
  return src === 'pot' || src === 'mint' ? <span className="y-plant-photo">{image}</span> : image;
}
Picture.propTypes = { src: P.string.isRequired, alt: P.string.isRequired };

export function Pictures({ images, onChange }) {
  const [loading, setLoading] = useState(false);
  async function add(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    setLoading(true);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
      canvas.width = bitmap.width * scale;
      canvas.height = bitmap.height * scale;
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      onChange([...images, canvas.toDataURL('image/webp', 0.8)]);
    } catch {
      toast('无法读取图片，请重新选择');
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="y-pictures">
      {images.map((src, i) => (
        <div key={i}>
          <Picture src={src} alt={'图片' + (i + 1)} />
          <button type="button" aria-label="移除图片" onClick={() => onChange(images.filter((_, n) => n !== i))}>
            <X />
          </button>
        </div>
      ))}
      {images.length < 3 && (
        <label>
          <Camera size={28} />
          {loading ? '读取中' : '添加图片'}
          <input type="file" accept="image/*" hidden disabled={loading} onChange={add} />
        </label>
      )}
    </div>
  );
}
Pictures.propTypes = { images: P.array, onChange: P.func };

export function ChoiceList({ value, options, onChange }) {
  const { close } = useCommunity();
  return options.map((option) => (
    <button
      key={option}
      type="button"
      className="y-option"
      aria-pressed={option === value}
      onClick={() => {
        if (onChange(option) !== false) close();
      }}
    >
      {option}
      {option === value && <Check weight="bold" />}
    </button>
  ));
}
ChoiceList.propTypes = { value: P.string, options: P.arrayOf(P.string), onChange: P.func };

export function Choice({ label, value, options, onChange }) {
  const { open } = useCommunity();
  return (
    <button
      type="button"
      className="y-choice"
      aria-label={label + '，' + value}
      aria-haspopup="dialog"
      onClick={() => open(label, <ChoiceList value={value} options={options} onChange={onChange} />)}
    >
      {value}
      <CaretDown className="y-caret" aria-hidden="true" />
    </button>
  );
}
Choice.propTypes = { label: P.string, value: P.string, options: P.array, onChange: P.func };

export function Prompt({ fields, onSave, submit = '确认' }) {
  const { close } = useCommunity();
  const [error, setError] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const values = Object.fromEntries(new FormData(e.currentTarget));
        if (Object.values(values).some((v) => !v.trim())) return setError('请填写完整信息');
        if (onSave(values) !== false) close();
      }}
      onInput={() => setError('')}
    >
      {fields.map(([name, label, options]) => (
        <Row key={name} label={label}>
          {!Array.isArray(options) ? (
            <input
              required
              name={name}
              aria-label={label}
              placeholder={'请输入' + label}
              maxLength={60}
              {...options}
            />
          ) : options.length === 1 ? (
            <>
              <input type="hidden" name={name} value={options[0]} />
              {options[0]}
            </>
          ) : (
            <div className="y-options" role="radiogroup" aria-label={label}>
              {options.map((x, i) => (
                <label key={x}>
                  <input type="radio" name={name} value={x} defaultChecked={i === 0} />
                  {x}
                </label>
              ))}
            </div>
          )}
        </Row>
      ))}
      {error && <div role="alert">{error}</div>}
      <button className="y-primary">{submit}</button>
    </form>
  );
}
Prompt.propTypes = { fields: P.array, onSave: P.func, submit: P.string };
