import { InformationCircleOutline } from 'antd-mobile-icons';

const methods = [
  { art: 'insurance', name: '社保', text: '查询社保信息，准备居住证、劳动合同等附件。' },
  { art: 'business', name: '创业', text: '准备营业执照、用人社保和完税证明等附件。' },
  { art: 'other', name: '其他', text: '按学校要求补充其他证明材料。' },
];

export const BusinessGuide = () => (
  <div className="business-guide">
    <h2>按报名方式准备材料</h2>
    <section>
      <div className="business-guide-row">
        <div>
          <h3>户证一致</h3>
          <p>先看学校要求。有的学校要求城区<strong>有户或有房</strong>，有的学校要求城区<strong>有户且有房</strong>。</p>
        </div>
        <span className="business-art" data-art="house" aria-hidden="true" />
      </div>
      <div className="business-special">
        <h4>自建房、拆迁安置房怎么填？</h4>
        <p>这类房产无法自动匹配。打开<span>「房产及居住信息」</span>，在<span>「报名依据」</span>中选择<strong>「特殊房产」</strong>，手动填写产权人和房产信息，再按学校要求上传证明材料。</p>
      </div>
    </section>
    <section>
      <h3>统筹</h3>
      <p>根据监护人或户主信息，按实际情况选择一种方式。</p>
      <ul>
        {methods.map(({ art, name, text }) => (
          <li className="business-guide-row" key={art}>
            <span className="business-art" data-art={art} aria-hidden="true" />
            <div><h4>{name}</h4><p>{text}</p></div>
          </li>
        ))}
      </ul>
    </section>
    <section className="business-guide-row">
      <div>
        <h3>民办</h3>
        <p>只需填写学生和监护人的基本信息，上传户口簿和身份证。</p>
      </div>
      <span className="business-art" data-art="private" aria-hidden="true" />
    </section>
    <section>
      <h2>报名流程</h2>
      <div className="business-guide-row">
        <ol>
          <li>选学段和学校，读招生政策</li>
          <li>按要求填写信息、上传材料</li>
          <li>预览核对，确认提交报名</li>
          <li>到「我的报名」查审核进度</li>
        </ol>
        <span className="business-art" data-art="books" aria-hidden="true" />
      </div>
      <p className="business-notice"><InformationCircleOutline />具体条件和材料以所选学校的招生政策为准。</p>
    </section>
  </div>
);
