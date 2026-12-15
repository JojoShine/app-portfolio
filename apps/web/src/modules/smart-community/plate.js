export const provinceRows = ['京沪粤苏浙鲁豫川', '津渝冀晋蒙辽吉黑', '皖闽赣鄂湘桂琼贵', '云藏陕甘青宁新'];
const provinces = provinceRows.join('');

export function acceptsPlateKey(index, key) {
  if (index === 0) return key.length === 1 && provinces.includes(key);
  return index === 1 ? /^[A-HJ-NP-Z]$/.test(key) : /^[A-HJ-NP-Z0-9]$/.test(key);
}

export function plateCode(text) {
  return text.toUpperCase().replace(/[\s·.-]/g, '');
}

export function validPlate(code) {
  return (code.length === 7 || code.length === 8) && [...code].every((key, index) => acceptsPlateKey(index, key));
}
