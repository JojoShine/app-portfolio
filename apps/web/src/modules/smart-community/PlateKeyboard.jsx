import { useEffect, useRef, useState } from 'react';
import P from 'prop-types';
import { Backspace, GasPump, Lightning } from '@phosphor-icons/react';
import { useCommunity } from './model';
import { acceptsPlateKey, plateCode, provinceRows, validPlate } from './plate';

const keyRows = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export default function PlateKeyboard({ value = '', cars = [], onConfirm }) {
  const { close } = useCommunity();
  const activeSlot = useRef(null);
  const [draft, setDraft] = useState(() => [...plateCode(value)]);
  const [size, setSize] = useState(draft.length || 7);
  const [cursor, setCursor] = useState(0);
  const slots = Array.from({ length: size }, (_, i) => draft[i] || '');
  const code = slots.join('');
  const duplicate = code.length === size && cars.some((car) => plateCode(car) === code);
  const rows = cursor === 0 ? provinceRows : keyRows;

  function selectSize(length) {
    const empty = Array.from({ length }, (_, i) => draft[i]).findIndex((key) => !key);
    setSize(length);
    setCursor(empty === -1 ? length - 1 : empty);
  }

  function type(key) {
    const next = [...draft];
    if (key === 'Backspace') {
      const index = draft[cursor] ? cursor : Math.max(0, cursor - 1);
      next[index] = '';
      setCursor(index);
    } else {
      if (!acceptsPlateKey(cursor, key)) return;
      next[cursor] = key;
      setCursor(Math.min(cursor + 1, size - 1));
    }
    setDraft(next);
  }

  useEffect(() => {
    const dialog = activeSlot.current.closest('dialog');
    // Switching between province and letter keys removes the focused key.
    if (dialog.open) activeSlot.current.focus({ preventScroll: true });
    function keydown(event) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
      if (event.key === 'Backspace' || (event.key.length === 1 && event.key !== ' ')) {
        event.preventDefault();
        type(event.key === 'Backspace' ? event.key : event.key.toUpperCase());
      }
    }
    function paste(event) {
      const pasted = plateCode(event.clipboardData.getData('text'));
      if (!validPlate(pasted)) return;
      event.preventDefault();
      setDraft([...pasted]);
      setSize(pasted.length);
      setCursor(pasted.length - 1);
    }
    dialog.addEventListener('keydown', keydown);
    dialog.addEventListener('paste', paste);
    return () => {
      dialog.removeEventListener('keydown', keydown);
      dialog.removeEventListener('paste', paste);
    };
  });

  return (
    <div className="y-visit-sheet y-plate">
      <div className="y-plate-mode">
        <button type="button" aria-pressed={size === 7} onClick={() => selectSize(7)}>
          <GasPump />
          燃油车 · 7 位
        </button>
        <button type="button" aria-pressed={size === 8} onClick={() => selectSize(8)}>
          <Lightning />
          新能源 · 8 位
        </button>
      </div>
      <div className="y-plate-slots" aria-label="车牌号码" role="group">
        {slots.map((key, i) => (
          <button
            key={i}
            ref={cursor === i ? activeSlot : null}
            type="button"
            aria-label={'第' + (i + 1) + '位' + (key || '未填写')}
            aria-current={cursor === i}
            onClick={() => setCursor(i)}
          >
            {key}
          </button>
        ))}
      </div>
      <div className="y-plate-tip" role="status" data-error={duplicate}>
        {duplicate
          ? '车辆已登记'
          : cursor === 0
            ? '请选择省份简称'
            : cursor === 1
              ? '请选择车牌第二位字母'
              : '点击上方任意一位可修改'}
      </div>
      <div className="y-plate-pad">
        {rows.map((row, i) => (
          <div key={row}>
            {[...row].map((key) => (
              <button key={key} type="button" disabled={!acceptsPlateKey(cursor, key)} onClick={() => type(key)}>
                {key}
              </button>
            ))}
            {i === rows.length - 1 && (
              <button type="button" aria-label="退格" onClick={() => type('Backspace')}>
                <Backspace />
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="y-flex">
        <button type="button" className="y-outline" onClick={close}>
          取消
        </button>
        <button
          type="button"
          className="y-primary"
          disabled={code.length !== size || duplicate}
          onClick={() => {
            if (onConfirm(code.slice(0, 2) + '·' + code.slice(2)) !== false) close();
          }}
        >
          确认
        </button>
      </div>
    </div>
  );
}
PlateKeyboard.propTypes = { value: P.string, cars: P.arrayOf(P.string), onConfirm: P.func.isRequired };
