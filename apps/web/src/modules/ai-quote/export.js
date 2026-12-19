import { date, number, money, groupLines, periodLabel } from './model.js';

const green = '#12604a';
const tint = '#e4f4ec';
const ink = '#102420';
const muted = '#546b64';
function expires(q) {
  const end = new Date(q.createdAt);
  end.setDate(end.getDate() + q.validity - 1);
  return date(end);
}

function notes(q, options) {
  return [['本次包含', q.scope], ['本次不含', q.exclude], ['报价条款', q.terms], ['报价方', options.issuer && q.issuer]].filter(row => row[1]);
}

// 使用同一张排版画布预览和导出。以 450 为逻辑宽度，正文逐行测量后确定长图高度。
export function draw(canvas, q, options) {
  const ctx = canvas.getContext('2d');
  const font = (size, bold) => (bold ? 'bold ' : '') + size + 'px "PingFang SC", "Microsoft YaHei", sans-serif';
  const rows = [];
  let y = 0;
  function cell(x, top, width, height, value, style = {}) {
    rows.push({ x, top, width, height, value, ...style });
  }
  function wrap(value, maxWidth, size) {
    ctx.font = font(size, false);
    const lines = [''];
    for (const char of value) {
      if (char === '\n') lines.push('');
      else if (ctx.measureText(lines.at(-1) + char).width > maxWidth) lines.push(char);
      else lines[lines.length - 1] += char;
    }
    return lines;
  }
  function paragraph(title, value, indent = 83, width = 347) {
    const lines = wrap(value, width - 22, 11);
    const height = 14 + 17 * lines.length;
    if (title) cell(20, y, 63, 31, title, { bold: true });
    else cell(indent, y, width, height, '', { fill: '#f5f9f7', border: true });
    lines.forEach((line, i) => cell(indent, y + 7 + i * 17, width, 17, line, { color: muted }));
    y += height;
  }
  function table(values, widths, height, styles) {
    let x = 20;
    values.forEach((v,i) => {
      cell(x, y, widths[i], height, v, { border: true, ...styles(i) });
      x += widths[i];
    });
    y += height;
  }
  cell(0, 0, 450, 6, '', { fill: green });
  const name = wrap(q.name + '报价单', 244, 23);
  name.forEach((s,i) => cell(10, 23 + 30*i, 268, 32, s, { size: 23, bold: true }));
  cell(273, 25, 167, 30, number(q) + '   V' + q.version, { align: 'right', color: green, bold: true });
  y = 46 + 30 * name.length;
  const client = wrap(q.client || '—', 117, 11);
  const meta = i => i % 2 ? { bold: true } : { fill: '#eff5f2', align: 'center', color: muted };
  const top = y;
  const period = wrap(periodLabel(q), 96, 11);
  table(['客户名称', '', '交付周期', ''], [78,138,76,118], 18 + Math.max(client.length,period.length) * 18, meta);
  period.forEach((s,i) => cell(312, top + 9 + i*18, 118, 18, s, { bold: true }));
  client.forEach((s,i) => cell(98, top + 9 + i*18, 138, 18, s, { bold: true }));
  table(['报价日期', date(q.createdAt), '有效至', expires(q)], [78,138,76,118], 36, meta);
  cell(10, y + 9, 160, 36, '费用明细', { size: 14, bold: true });
  cell(165, y + 9, 275, 36, '人民币（元）  单价含税', { align: 'right', color: muted });
  y += 48;
  const widths = [38, 92, 38, 40, 90, 112];
  table(['序号','功能或设备','单位','数量','单价','小计'], widths, 36, () => ({ fill: green, color: '#fff', bold: true, align: 'center' }));
  let serial = 0;
  for (const group of groupLines(q.lines)) {
    if (group.name) {
      cell(20,y,410,34,'',{ fill: tint, border: true });
      cell(20,y,264,34,group.name,{ bold: true, color: green, size: 12 });
      cell(284,y,146,34,'小计 ' + money(group.subtotal,2),{ bold: true, align: 'right', color: green });
      y += 34;
    }
    for (const { line } of group.items) {
      const titles = wrap(line.name, 70, 11);
      const start = y;
      table([String(++serial).padStart(2,'0'), '', line.unit || '项', line.quantity, money(line.cents,2).slice(1),
        money(line.cents * line.quantity,2).slice(1)], widths, 22 + 18 * titles.length,
      j => ({ align: j < 4 ? 'center' : 'right', bold: j === 5 }));
      titles.forEach((s,k) => cell(58, start + 11 + k*18, 92, 18, s, { bold: true }));
      if (options.detail && line.detail) paragraph('', line.detail, 20, 410);
    }
  }
  cell(20,y,410,44,'含税合计',{ fill:tint, border:true, bold:true, color:green, size:13 });
  cell(126,y,304,44,money(q.total,2),{ align:'right', bold:true, size:20, color:green });
  y += 54;
  cell(10,y,200,36,'报价说明',{ bold:true, size:14 });
  y += 36;
  notes(q, options).forEach(([title,value]) => paragraph(title,value));
  const width = Math.min(options.hd ? 1600 : 900, Math.floor(15500 * 450 / (y + 26)));
  canvas.width = width;
  canvas.height = Math.ceil(Math.max(y + 26, 636) * width / 450);
  ctx.scale(width / 450, width / 450);
  ctx.fillStyle = 'white';
  ctx.fillRect(0,0,450,canvas.height);
  ctx.textBaseline = 'middle';
  ctx.lineWidth = .7;
  ctx.strokeStyle = '#b8cbc4';
  for (const r of rows) {
    if (r.fill) { ctx.fillStyle = r.fill; ctx.fillRect(r.x,r.top,r.width,r.height); }
    if (r.border) ctx.strokeRect(r.x,r.top,r.width,r.height);
    ctx.fillStyle = r.color || ink;
    ctx.font = font(r.size || 11, r.bold);
    ctx.textAlign = r.align || 'left';
    const offset = r.align === 'right' ? r.width-8 : r.align === 'center' ? r.width/2 : 10;
    ctx.fillText(String(r.value), r.x+offset, r.top+r.height/2, r.width-12);
  }
}

export async function workbook(q, options) {
  const { default: write } = await import('write-excel-file/universal-single-thread');
  const row = (title, value) => [{ value:title, fontWeight:'bold' },{ value, type:String, columnSpan:5, wrap:true,
    height: Math.max(24, value.split('\n').reduce((n, line) => n + Math.max(1,Math.ceil(line.length / 32)), 0)*18) }];
  const format = '#,##0.00';
  const data = [
    [{ value:q.name+'报价单', fontSize:18, fontWeight:'bold', height:36, columnSpan:6 }],
    row('编号',number(q)+'  V'+q.version),
    row('客户', q.client || '—'), row('交付周期', periodLabel(q)),
    row('有效期',date(q.createdAt)+' 至 '+expires(q)),
    ['序号','功能或设备','单位','数量','单价（元）','小计（元）'].map(value => ({ value, fontWeight:'bold', textColor:'#ffffff', backgroundColor:green, height:26 })),
  ];
  let serial = 0;
  const totals = [];
  for (const group of groupLines(q.lines)) {
    if (group.name) data.push(row('业务模块', group.name));
    const start = data.length + 1;
    for (const { line } of group.items) {
      const at = data.length + 1;
      data.push([++serial, {value:line.name,type:String,wrap:true,height:Math.ceil(line.name.length / 12)*20}, line.unit || '项', line.quantity, {value:line.cents/100,format},
        {type:'Formula', value:'ROUND(D'+at+'*E'+at+',2)',format}]);
      if (line.detail && options.detail) data.push(row('交付说明',line.detail));
    }
    const range = 'F'+start+':F'+data.length;
    if (group.name) data.push([{value:'模块小计',fontWeight:'bold'},null,null,null,null,
      {type:'Formula',value:'SUM('+range+')',format,backgroundColor:tint}]);
    totals.push(group.name ? 'F'+data.length : range);
  }
  data.push([{ value:'含税合计', fontWeight:'bold' },null,null,null,null,
    { type:'Formula', value:'SUM('+totals.join(',')+')', format, fontWeight:'bold',backgroundColor:tint }]);
  notes(q,options).forEach(([title,value]) => data.push(row(title,value)));
  return write(data, { sheet:'报价明细', columns:[16,28,10,10,20,24].map(width => ({width})) }).toBlob();
}

export async function exportBlob(canvas, q, options) {
  if (options.format === 'xlsx') return workbook(q, options);
  if (options.format === 'pdf') {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.create();
    const image = await doc.embedPng(canvas.toDataURL('image/png'));
    const height = 595 * image.height / image.width;
    doc.addPage([595, height]).drawImage(image, { x:0, y:0, width:595, height });
    return new Blob([await doc.save()], { type:'application/pdf' });
  }
  return new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(Error('图片导出失败，请重试'))));
}
