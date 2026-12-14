import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Popup } from 'antd-mobile';
import enrollmentService from '../services';

export const SchoolPolicyPopup = ({ school, year, onClose, onConfirm }) => {
  const [policy, setPolicy] = useState(null);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setPolicy(null);
    setError('');
    setChecked(false);
    enrollmentService.getSchoolPolicy(school.id).then((data) => {
      if (active) setPolicy(data);
    }).catch((reason) => {
      if (active) setError(reason.message || '招生政策加载失败');
    });
    return () => { active = false; };
  }, [school.id, retry]);

  return <Popup visible showCloseButton onClose={onClose} onMaskClick={onClose} getContainer={() => document.querySelector('.enrollment-app')} bodyClassName="school-policy-popup">
    <section className="school-policy-sheet" role="dialog" aria-modal="true" aria-labelledby="school-policy-title">
      <header><h2 id="school-policy-title">招生政策</h2><p>{school.name}</p></header>
      <div className="school-policy-sheet__body">
        {error ? <div role="alert"><p>{error}</p><button type="button" onClick={() => setRetry((value) => value + 1)}>重新加载</button></div> : !policy ? <p role="status">正在加载招生政策…</p> : <article>
          <h3>{policy.policyTitle || `${year}年${school.name}招生报名须知`}</h3>
          <p className="school-policy-sheet__meta">适用年度：{year}年 · 政策版本：{policy.policyVersion}</p>
          {(policy.policyContent?.sections || []).map((section, index) => <section key={`${section.title}-${index}`}>
            <h4>{section.title}</h4>
            {(section.paragraphs || []).map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
            {!!section.items?.length && <ol>{section.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ol>}
          </section>)}
          {!policy.policyContent?.sections?.length && <p>该学校暂无补充政策内容。</p>}
        </article>}
      </div>
      {onConfirm && <footer>
        <label className="school-policy-sheet__consent"><input type="checkbox" checked={checked} disabled={!policy} onChange={(event) => setChecked(event.target.checked)} /><span>我已阅读并理解上述招生政策</span></label>
        <button type="button" disabled={!policy || !checked} onClick={() => { if (policy && checked) onConfirm(policy); }}>同意并继续</button>
      </footer>}
    </section>
  </Popup>;
};

SchoolPolicyPopup.propTypes = {
  school: PropTypes.shape({ id: PropTypes.string.isRequired, name: PropTypes.string.isRequired }).isRequired,
  year: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func,
};
