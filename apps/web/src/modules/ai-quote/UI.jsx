import P from 'prop-types';
import { CaretLeft, CaretRight, Waveform, Check, X } from '@phosphor-icons/react';
import { useQuote } from './context';
import { money, total, groupLines } from './model';

export function Header({ title, right, onBack }) {
  const { back } = useQuote();
  return <header className="aq-header">
    <button aria-label="返回" onClick={onBack || back}><CaretLeft /></button>
    <strong>{title}</strong><div>{right}</div>
  </header>;
}
Header.propTypes = { title: P.node, right: P.node, onBack: P.func };

export function Actions({ children, tip }) {
  return <footer className="aq-actions">{tip && <p>{tip}</p>}<div>{children}</div></footer>;
}
Actions.propTypes = { children: P.node, tip: P.node };

export function Row({ children, value, onClick, icon: Icon }) {
  const Tag = onClick ? 'button' : 'div';
  return <Tag className="aq-row" onClick={onClick}>{Icon && <Icon />}<span>{children}</span>
    {value != null && <span>{value}</span>}{onClick && <CaretRight size={15} />}</Tag>;
}
Row.propTypes = { children: P.node, value: P.node, onClick: P.func, icon: P.elementType };

export function Toggle({ children, checked, change }) {
  return <button className="aq-row" role="switch" aria-checked={checked} onClick={() => change(!checked)}>
    <span>{children}</span><i className="aq-toggle" />
  </button>;
}
Toggle.propTypes = { children: P.node, checked: P.bool, change: P.func };

export function Sheet({ title, close, children }) {
  return <div className="aq-mask" onClick={close}>
    <section role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
      <h2>{title}<button aria-label="关闭" onClick={close}><X /></button></h2>{children}
    </section>
  </div>;
}
Sheet.propTypes = { title: P.string, close: P.func, children: P.node };

export function Mark({ children }) {
  return <h3 className="aq-mark"><Waveform size={24} weight="bold" />{children}</h3>;
}
Mark.propTypes = { children: P.node };

export function Result({ icon: Icon = Check, title, children }) {
  return <div className="aq-result"><i><Icon size={36} /></i><h1>{title}</h1><p>{children}</p></div>;
}
Result.propTypes = { icon: P.elementType, title: P.node, children: P.node };

export function Amount({ lines, label = '含税总价' }) {
  const sum = total(lines);
  return <div className="aq-amount"><p>{label}</p><strong>{money(sum)}</strong>
    {sum > 0 && <div>{lines.map(item => <i key={item.name} style={{ flex: item.cents * item.quantity }} />)}</div>}
  </div>;
}
Amount.propTypes = { lines: P.array, label: P.string };

export function Lines({ lines, select }) {
  return groupLines(lines).map(({ name, items, subtotal }) => <div className="aq-group" key={name}>
    {name && <h3><span>{name}</span><span>{money(subtotal)}</span></h3>}
    {items.map(({ line, index }) => <Row key={line.name} value={<b>{money(line.cents * line.quantity)}</b>}
      onClick={select && (() => select(index))}>
      {line.name}{!line.unit && line.quantity > 1 && ' × ' + line.quantity}
      {line.unit && <span className="aq-line-detail">{line.quantity} {line.unit} × {money(line.cents)}</span>}
      {line.detail && line.detail !== line.name && <span className="aq-line-detail">{line.detail}</span>}
    </Row>)}
  </div>);
}
Lines.propTypes = { lines: P.array, select: P.func };
