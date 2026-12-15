import {useState} from 'react';
import PropTypes from 'prop-types';
import {Icon} from './UI';

export default function Composer({placeholder, onSend, busy = false, numeric = false}) {
  const [value, setValue] = useState('');
  return <footer className="pm-composer">
    <form aria-busy={busy} onSubmit={async e => {
      e.preventDefault();
      if (!busy && value.trim() && await onSend(value.trim())) setValue('');
    }}>
      <input aria-label={placeholder} placeholder={placeholder} inputMode={numeric ? 'decimal' : 'text'}
        readOnly={busy} autoComplete="off" maxLength={160} value={value} onChange={e => setValue(e.target.value)}/>
      <button disabled={busy} aria-label="发送"><Icon name="send" size={21}/></button>
    </form>
    <p role="status">{busy ? '正在处理，请稍候…' : '提问可能发送至 DeepSeek，请勿输入敏感信息'}</p>
  </footer>;
}
Composer.propTypes = {
  placeholder:PropTypes.string.isRequired, onSend:PropTypes.func.isRequired,
  busy:PropTypes.bool, numeric:PropTypes.bool,
};
