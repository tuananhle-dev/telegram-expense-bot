// Doc so tien tieng Viet: 50000, 50k, 50.000, 1.500.000, 1,500,000,
// 1.5tr, 1,5tr, 1.234tr, 2tr5, 50.5k, 50 nghin, 50 ngan, 1 trieu, 2 ty
// (co dau hoac khong dau). Tra null neu khong doc duoc hoac so qua lon.
// Don vi viet bang chu phai doc dung: "50 nghin" la 50.000d, khong phai 50d
// kem ghi chu "nghin".
const MAX_AMOUNT = 1000000000000; // 1.000 ty dong, chan go nham them so 0

const MULTIPLIERS = {
  k: 1000,
  'nghìn': 1000,
  nghin: 1000,
  'ngàn': 1000,
  ngan: 1000,
  tr: 1000000,
  m: 1000000,
  'triệu': 1000000,
  trieu: 1000000,
  'tỷ': 1000000000,
  ty: 1000000000,
};

function parseAmount(text) {
  const input = String(text).trim();
  // Chu so cuoi sau don vi viet tat la phan muoi: 2tr5 = 2,5 trieu.
  // Don vi dai nhat dung truoc (trieu truoc tr) de khong doc thieu chu.
  const m = input.match(
    /^([\d.,]+)\s*(triệu|trieu|nghìn|nghin|ngàn|ngan|tỷ|ty|tr|k|m)?(\d)?(?=\s|$|đ|vnđ|vnd)/i
  );
  if (!m) return null;
  const unit = (m[2] || '').toLowerCase();
  const tenth = m[3];
  let raw = m[1];
  // Phan muoi chi dung voi viet tat k/tr: "2trieu5" hay "50nghin5" khong
  // phai cach viet quen thuoc, tu choi thay vi doan.
  if (tenth && (unit !== 'k' && unit !== 'tr' || /[.,]/.test(raw))) return null;

  if (unit && /^\d+[.,]\d+$/.test(raw)) {
    // 1.5tr / 1,5tr / 1.234tr / 50.5k: mot dau phan cach duy nhat kem don vi
    // la dau thap phan, ke ca khi phan thap phan co 3 chu so.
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
  if (tenth) v += Number(tenth) / 10;
  if (unit) v *= MULTIPLIERS[unit];
  v = Math.round(v);
  if (v <= 0 || v > MAX_AMOUNT) return null;
  // Duoi tien te dinh lien hoac dung rieng o cuoi ("50kđ", "50000 vnd")
  // khong phai ghi chu; bo di ke ca khi khong con chu nao phia sau.
  const rest = input.slice(m[0].length).trim()
    .replace(/^(đ|vnđ|vnd)(\s+|$)/i, '')
    // "50 nghin dong cafe": bo "dong" tien te, nhung giu "dong ho" (watch).
    .replace(/^(đồng|dong)(\s+|$)(?!hồ(?=\s|$)|ho(?=\s|$))/i, '');
  return { amount: v, rest };
}

module.exports = { parseAmount, MAX_AMOUNT };
