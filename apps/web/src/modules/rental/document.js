import { homeById, unit, period, money, termsFor } from './data';

export function pages(c) {
  const h = homeById(c.home);
  return [
    [
      [
        '一、房屋基本情况',
        '房屋坐落于海安市' +
          h.district +
          unit(c) +
          '，建筑面积 ' +
          h.area +
          ' 平方米，户型为' +
          h.layout +
          '，出租方式为' +
          h.type +
          '。',
      ],
      ['二、租赁期限', period(c) + '，租期' + termsFor(c) + '。'],
      [
        '三、租金与押金',
        '每月租金 ' +
          money(h.rent) +
          '，按季支付。押金 ' +
          money(h.rent) +
          '，首期合计 ' +
          money(h.rent * 4) +
          '。',
      ],
    ],
    [
      [
        '四、支付方式',
        '租金采用押一付三。首期包含三个月租金和一个月押金，后续每期应付 ' + money(h.rent * 3) + '。',
      ],
      ['五、其他费用', '本示例的水、电、燃气等费用不计入租金，交接时由双方核对表计读数。'],
    ],
    [
      ['六、房屋交接', '双方核对房屋设施、家具、家电和钥匙，在交接单记录数量和使用状况。'],
      ['七、配置清单', '本房源标注的特色为' + h.tags.join('、') + '。具体设施以双方确认的交接清单为准。'],
    ],
    [
      ['八、房屋使用', '承租人将房屋用于居住，爱护室内设施，遵守小区管理约定。'],
      ['九、维修报事', '发现设施故障后，可通过租房服务提交故障描述和预约时段，双方协商维修安排。'],
    ],
    [
      ['十、续租安排', '承租人可在租期结束前提出续租意向。双方确认新的租期和租金后另行签署。'],
      ['十一、退租交接', '双方协商验房时间，核对设施、水电费用和押金明细，办理钥匙交接。'],
    ],
    [
      ['十二、签署记录', '此文件为海安租房界面演示，房源、金额和身份均为示例，不用于实际交易。'],
      ['出租方（甲方）', '王明 · ' + (c.owner ? '模拟签署于 ' + c.owner : '待签署')],
      ['承租方（乙方）', '林晓 · ' + (c.tenant ? '模拟签署于 ' + c.tenant : '待签署')],
    ],
  ];
}

// Keep the preview and the local, image-based PDF on the same six pages.
export async function contractPdf(c) {
  const images = [];
  for (const [index, items] of pages(c).entries()) {
    const canvas = document.createElement('canvas');
    canvas.width = 1190;
    canvas.height = 1684;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 1190, 1684);
    function text(str, x, y, font = '32px sans-serif', color = '#232323') {
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.fillText(str, x, y);
    }
    text(c.id, 88, 90, '26px sans-serif', '#666');
    text('示例合同 · 仅供演示', 838, 90, '26px sans-serif', '#af5100');
    text('房屋租赁合同', 440, 235, 'bold 50px sans-serif');
    text('出租方（甲方） 王明                 承租方（乙方） 林晓', 88, 335);
    let y = 445;
    for (const [title, body] of items) {
      text(title, 88, y, 'bold 36px sans-serif');
      y += 65;
      ctx.font = '32px sans-serif';
      let line = '';
      for (const char of body) {
        if (ctx.measureText(line + char).width > 1000) {
          text(line, 88, y);
          y += 55;
          line = '';
        }
        line += char;
      }
      text(line, 88, y);
      y += 104;
    }
    if (index === 5 && c.signature) {
      const image = new Image();
      image.src = c.signature;
      await image.decode();
      ctx.drawImage(image, 90, y, 350, 145);
    }
    text('第 ' + (index + 1) + ' 页 / 共 6 页', 490, 1580, '26px sans-serif', '#666');
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.91));
    images.push(await blob.arrayBuffer());
  }
  const parts = [],
    offsets = [0];
  let length = 0;
  const write = (value) => {
    const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : value;
    parts.push(bytes);
    length += bytes.byteLength;
  };
  function object(id, body) {
    offsets[id] = length;
    write(id + ' 0 obj\n' + body + '\nendobj\n');
  }
  write('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(
    2,
    '<< /Type /Pages /Count ' +
      images.length +
      ' /Kids [' +
      images.map((_, i) => 3 + i * 3 + ' 0 R').join(' ') +
      '] >>'
  );
  images.forEach((image, i) => {
    const id = 3 + i * 3;
    object(
      id,
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Photo ' +
        (id + 2) +
        ' 0 R >> >> /Contents ' +
        (id + 1) +
        ' 0 R >>'
    );
    const draw = 'q 595 0 0 842 0 0 cm /Photo Do Q\n';
    object(id + 1, '<< /Length ' + draw.length + ' >>\nstream\n' + draw + 'endstream');
    offsets[id + 2] = length;
    write(
      id +
        2 +
        ' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        image.byteLength +
        ' >>\nstream\n'
    );
    write(image);
    write('\nendstream\nendobj\n');
  });
  const xref = length;
  write('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  for (const pos of offsets.slice(1)) write(String(pos).padStart(10, '0') + ' 00000 n \n');
  write('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}
