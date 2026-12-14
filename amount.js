// Doc so tien tieng Viet: 50000, 50k, 50.000, 1.500.000, 1,500,000,
// 1.5tr, 1,5tr, 50.5k. Tra null neu khong doc duoc hoac so qua lon.
const MAX_AMOUNT = 1000000000000; // 1.000 ty dong, chan go nham them so 0

function parseAmount(text) {
  const input = String(text).trim();
  const m = input.match(/^([\d.,]+)\s*(k|tr|m|trieu)?\b/i);
  if (!m) return null;
  const unit = (m[2] || '').toLowerCase();
  let raw = m[1];

  if (unit && /^\d+[.,]\d{1,2}$/.test(raw)) {
    // 1.5tr / 1,5tr / 50.5k: dau phan cach la dau thap phan khi co don vi
    raw = raw.replace(',', '.');
  } else if (/^\d{1,3}([.,]\d{3})+$/.test(raw)) {
    // 50.000 / 1.500.000 / 1,500,000: phan cach hang nghin
    raw = raw.replace(/[.,]/g, '');
  } else if (/^\d+[.,]\d+$/.test(raw)) {
    raw = raw.replace(',', '.');
  } else if (!/^\d+$/.test(raw)) {
    return null;
  }

  let v = parseFloat(raw);
  if (!Number.isFinite(v) || v <= 0) return null;
  if (unit === 'k') v *= 1000;
  if (unit === 'tr' || unit === 'trieu' || unit === 'm') v *= 1000000;
  v = Math.round(v);
  if (v <= 0 || v > MAX_AMOUNT) return null;
  const rest = input.slice(m[0].length).trim().replace(/^(đ|vnđ|vnd)\s+/i, '');
  return { amount: v, rest };
}

module.exports = { parseAmount, MAX_AMOUNT };
