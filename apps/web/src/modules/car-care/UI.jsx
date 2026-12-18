import AppImage from '../../shared/components/AppImage';
import { imageBackground } from '../../shared/utils/image';
import P from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  CaretLeft,
  CaretRight,
  Check,
  CheckCircle,
  Circle,
  X,
  Info,
  Camera,
  MagnifyingGlass,
  Phone,
} from '@phosphor-icons/react';
import { useAuto, say, pic } from './context';
import { stores, itemOf, when, total } from './model';
export function Top({ children, right }) {
  const { back } = useAuto();
  return (
    <header>
      <button aria-label="返回" onClick={back}>
        <CaretLeft size={22} />
      </button>
      <h2>{children}</h2>
      {right || <span />}
    </header>
  );
}
Top.propTypes = { children: P.node, right: P.node };
export function Sheet({ sheet }) {
  const { close } = useAuto(),
    ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={sheet.center ? 'center' : ''}
      onCancel={close}
      aria-label={sheet.title}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="between sheet-heading">
          <h2>{sheet.title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {sheet.body}
      </section>
    </dialog>
  );
}
Sheet.propTypes = { sheet: P.object };
export function Row({ label, children, onClick, icon: Icon, chevron = true }) {
  const T = onClick ? 'button' : 'div';
  return (
    <T className="ac-row" onClick={onClick}>
      {Icon && <Icon size={20} className="teal" />}
      <span>{label}</span>
      <div>{children}</div>
      {onClick && chevron && <CaretRight size={14} />}
    </T>
  );
}
Row.propTypes = { label: P.node, children: P.node, onClick: P.func, icon: P.elementType, chevron: P.bool };
export function Switch({ label, value, change }) {
  return (
    <button className="ac-row" role="switch" aria-checked={!!value} onClick={() => change(!value)}>
      <span>{label}</span>
      <i />
    </button>
  );
}
Switch.propTypes = { label: P.string, value: P.bool, change: P.func };
export function Note({ children, warn }) {
  return (
    <div className={'ac-note' + (warn ? ' warn' : '')}>
      <Info size={17} />
      {children}
    </div>
  );
}
Note.propTypes = { children: P.node, warn: P.bool };
export function Bar({ children, action, run, disabled }) {
  return (
    <footer>
      {children}
      <button className="cta" disabled={disabled} onClick={run}>
        {action}
      </button>
    </footer>
  );
}
Bar.propTypes = { children: P.node, action: P.node, run: P.func, disabled: P.bool };
export function Choices({ list, value, change, mode = 'choices' }) {
  return (
    <div className={mode}>
      {list.map((label, i) => {
        const on = Array.isArray(value) ? value.includes(i) : value === i;
        return (
          <button key={i} aria-pressed={on} onClick={() => change(i)}>
            {label}
            {mode === 'radios' &&
              (on ? <CheckCircle weight="fill" size={21} /> : <Circle size={21} weight="light" />)}
          </button>
        );
      })}
    </div>
  );
}
Choices.propTypes = { list: P.array, value: P.oneOfType([P.number, P.array]), change: P.func, mode: P.string };
export function Thumb({ img, name, sub, right, onClick, selected }) {
  const T = onClick ? 'button' : 'div';
  return (
    <T className="ac-thumb" onClick={onClick} aria-pressed={selected}>
      <AppImage src={pic(img)} data-image={img} alt="" />
      <div>
        <strong>{name}</strong>
        {sub && <small>{sub}</small>}
      </div>
      {right}
      {onClick && selected === undefined && <CaretRight size={14} />}
    </T>
  );
}
Thumb.propTypes = {
  img: P.string,
  name: P.node,
  sub: P.node,
  right: P.node,
  onClick: P.func,
  selected: P.bool,
};
export function Product({ data, onClick, compact = false }) {
  const item = itemOf(data);
  return (
    <Thumb
      img={item.img}
      name={item.name}
      sub={
        compact
          ? data.car.plate + ' · ' + (data.date || when(data))
          : stores[data.shop].name + ' · ' + when(data)
      }
      right={
        <b className="money">
          <span>¥</span>
          {total(data)}
        </b>
      }
      onClick={onClick}
    />
  );
}
Product.propTypes = { data: P.object, onClick: P.func, compact: P.bool };
export function Hero({ img, title, sub }) {
  return (
    <div className="ac-hero image-background" style={imageBackground(pic(img))}>
      <h1>{title}</h1>
      <span>{sub}</span>
    </div>
  );
}
Hero.propTypes = { img: P.string, title: P.node, sub: P.node };
export function Banner({ tag, title, sub }) {
  return (
    <div className="ac-banner">
      <div>
        <b>{tag}</b>
        <h1>{title}</h1>
        <small>{sub}</small>
      </div>
      <AppImage src={pic('car')} alt="" />
    </div>
  );
}
Banner.propTypes = { tag: P.node, title: P.node, sub: P.node };
export function Vehicle() {
  const { d, go } = useAuto();
  return (
    <section>
      <Thumb
        img="car"
        name={d.car.brand}
        sub={d.car.plate}
        right={<b className="teal">换车</b>}
        onClick={() => go('garage', null, { pick: true })}
      />
    </section>
  );
}
export function Steps({ list, index }) {
  return (
    <div className="ac-steps">
      {list.map((a, i) => (
        <span aria-current={i === index ? 'step' : undefined} className={i <= index ? 'teal' : ''} key={a}>
          <b>{i < index ? <Check weight="bold" /> : i + 1}</b>
          {a}
        </span>
      ))}
    </div>
  );
}
Steps.propTypes = { list: P.array, index: P.number };
export function Code({ value }) {
  const [src, set] = useState('');
  useEffect(() => {
    QRCode.toDataURL('demo:car-care:' + value, { width: 320, margin: 1 })
      .then(set)
      .catch(() => say('生成演示码失败'));
  }, [value]);
  return (
    <div className="ac-code">
      {src && <AppImage src={src} alt="模拟核销码" />}
      <h1>{value}</h1>
    </div>
  );
}
Code.propTypes = { value: P.string };
export function Search({ value, change, hint = '搜索门店与服务' }) {
  return (
    <label className="ac-search">
      <MagnifyingGlass size={20} />
      <input
        type="search"
        aria-label={hint}
        value={value}
        placeholder={hint}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
Search.propTypes = { value: P.string, change: P.func, hint: P.string };
export function Contact({ shop, compact = false }) {
  const { open, close } = useAuto();
  const store = stores[shop];
  return (
    <button
      aria-label="联系门店"
      className={compact ? 'icon-action' : 'ac-outline'}
      onClick={() =>
        open(
          '联系门店',
          <>
            <Thumb img={store.img} name={store.name} sub={store.address} />
            <p>营业时间 08:00 – 19:00</p>
            <Note>本机模拟门店，不会拨出真实电话。</Note>
            <button
              className="cta"
              onClick={() => {
                close();
                say('模拟通话已结束');
              }}
            >
              模拟拨打电话
            </button>
          </>,
        )
      }
    >
      <Phone size={18} />
      {!compact && '联系门店'}
    </button>
  );
}
Contact.propTypes = { shop: P.number, compact: P.bool };
export function Upload({ change, label = '添加图片' }) {
  const { open } = useAuto();
  const [images, set] = useState([]);
  return (
    <div className="ac-upload">
      {images.map((src, i) => (
        <div key={i}>
          <button onClick={() => open('照片预览', <AppImage className="preview" src={src} alt="照片预览" loading="eager" />)}>
            <AppImage src={src} alt="预览" />
          </button>
          <button
            aria-label="移除"
            onClick={() => {
              const next = images.filter((x) => x !== src);
              set(next);
              change?.(next);
            }}
          >
            <X />
          </button>
        </div>
      ))}
      {images.length < 3 && (
        <label>
          <Camera size={22} />
          {label}
          <input
            hidden
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files[0];
              e.target.value = '';
              if (!f) return;
              if (f.size > 5000000 || !f.type.startsWith('image/')) return say('请选择 5 MB 以内的图片');
              const url = URL.createObjectURL(f),
                img = new Image();
              img.onload = () => {
                URL.revokeObjectURL(url);
                const c = document.createElement('canvas'),
                  scale = Math.min(1, 480 / Math.max(img.width, img.height));
                c.width = img.width * scale;
                c.height = img.height * scale;
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                const next = [...images, c.toDataURL('image/jpeg', 0.72)];
                set(next);
                change?.(next);
              };
              img.onerror = () => {
                URL.revokeObjectURL(url);
                say('无法读取该图片');
              };
              img.src = url;
            }}
          />
        </label>
      )}
    </div>
  );
}
Upload.propTypes = { change: P.func, label: P.string };
