// Telegram expense bot (Node.js, MySQL)
// Cach dung:
//   /chi 50000 an trua        -> ghi 50.000d, noi dung "an trua"
//   50000 an trua             -> ghi nhanh khong can lenh
//   /homnay                   -> tong chi hom nay
//   /tuan                     -> tong chi 7 ngay qua
//   /thang                    -> tong chi thang nay
//   /xuat                     -> xuat file CSV cac khoan chi thang nay
//   /xoa <id>                 -> xoa mot khoan chi theo id
// Bien moi truong bat buoc: BOT_TOKEN (lay tu @BotFather, KHONG ghi truc tiep vao code)
// MySQL env vars: MYSQL_HOST, MYSQL_PORT,
// MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE. Neu khong co MySQL thi bot tu luu
// vao file SQLite local (can them dependency sqlite3 neu dung duong nay).
// Doc .env neu co (Node >= 20.12 co process.loadEnvFile san, khong can them
// dependency dotenv). Khong co file .env thi dung bien moi truong that cua
// he thong, vd khi deploy tren host da khai bao env san.
try { if (process.loadEnvFile) process.loadEnvFile(); } catch { /* khong co .env */ }
const TelegramBot = require('node-telegram-bot-api');
const mysql = require('mysql2/promise');
const fs = require('fs');
const { parseAmount } = require('./amount');

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error('Thieu BOT_TOKEN. Dat bien moi truong BOT_TOKEN truoc khi chay.');
  process.exit(1);
}

// Chi cho phep dung nguoi dung Telegram duoc uy quyen (dat TELEGRAM_USER_ID, co the
// ghi nhieu id cach nhau bang dau phay). Thieu bien nay thi bot khong khoi dong,
// tranh mo bot ghi chi phi cho bat ky ai tim thay username.
const ALLOWED = (process.env.TELEGRAM_USER_ID || '')
  .split(',').map(s => s.trim()).filter(Boolean);
if (!ALLOWED.length) {
  console.error('Thieu TELEGRAM_USER_ID. Dat bien moi truong TELEGRAM_USER_ID truoc khi chay.');
  process.exit(1);
}

// MySQL cung phai khai bao ro, khong mac dinh root/mat khau rong: thieu bien
// thi bot khong khoi dong thay vi ket noi nham database.
for (const key of ['MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DATABASE']) {
  if (!process.env[key]) {
    console.error(`Thieu ${key}. Dat bien moi truong ${key} truoc khi chay.`);
    process.exit(1);
  }
}

const bot = new TelegramBot(TOKEN, { polling: true });

// Cache promise khoi tao, khong cache pool chua san sang: hai tin nhan dau
// tien den cung luc thi tin thu hai phai cho CREATE TABLE xong moi ghi duoc,
// neu khong se loi "table doesn't exist" tren database moi. Khoi tao loi thi
// xoa cache de tin nhan sau thu lai thay vi ket cung mot pool hong.
let poolPromise = null;
function db() {
  if (!poolPromise) {
    poolPromise = initDb().catch((e) => { poolPromise = null; throw e; });
  }
  return poolPromise;
}

async function initDb() {
  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 5,
    timezone: '+07:00',
  });
  pool.on('connection', (c) => c.query("SET time_zone = '+07:00'"));
  await pool.execute(`CREATE TABLE IF NOT EXISTS expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    amount BIGINT NOT NULL,
    note VARCHAR(500) NOT NULL DEFAULT '',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_created (user_id, created_at)
  )`);
  return pool;
}

function fmt(n) { return Number(n).toLocaleString('vi-VN'); }

function isAllowed(msg) {
  // Chi chat rieng: neu bot bi them vao nhom, tong chi va file CSV khong
  // duoc gui vao nhom cho nguoi khac xem.
  return Boolean(msg.from) && msg.chat && msg.chat.type === 'private'
    && ALLOWED.includes(String(msg.from.id));
}

function onError(msg) {
  return (e) => {
    console.error(e);
    bot.sendMessage(msg.chat.id, 'Loi xu ly, anh thu lai sau.').catch(console.error);
  };
}

// Ngay theo gio Viet Nam (+07:00) cho file CSV, tranh lech ngay khi dung UTC.
function vnDate(d) {
  return new Date(new Date(d).getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

bot.onText(/\/start\b/, (msg) => {
  if (!isAllowed(msg)) return;
  bot.sendMessage(msg.chat.id,
    'Bot ghi chi phi san sang.\n\n' +
    'Ghi nhanh: gui `50000 an trua` hoac `/chi 50000 an trua`\n' +
    'Xem tong: /homnay, /tuan, /thang\n' +
    'Xuat file: /xuat (CSV thang nay)\n' +
    'Xoa: /xoa <id>');
});

async function addExpense(msg, amount, note) {
  const cleanNote = (note || '(khong ghi chu)').slice(0, 500);
  const p = await db();
  const [r] = await p.execute(
    'INSERT INTO expenses (user_id, amount, note) VALUES (?, ?, ?)',
    [msg.from.id, amount, cleanNote]);
  bot.sendMessage(msg.chat.id,
    `Da ghi: ${fmt(amount)}d - ${cleanNote} (id ${r.insertId})`);
}

bot.onText(/\/chi\s+(.+)/, (msg, match) => {
  if (!isAllowed(msg)) return;
  const parsed = parseAmount(match[1]);
  if (!parsed) return bot.sendMessage(msg.chat.id, 'Khong doc duoc so tien. Vi du: /chi 50000 an trua');
  addExpense(msg, parsed.amount, parsed.rest).catch(e => {
    console.error(e);
    bot.sendMessage(msg.chat.id, 'Loi luu du lieu, anh thu lai sau.');
  });
});

bot.on('message', (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;
  if (!isAllowed(msg)) return;
  const parsed = parseAmount(msg.text);
  if (!parsed) return; // Khong phai khoan chi thi bo qua, khong lam phien
  addExpense(msg, parsed.amount, parsed.rest).catch(e => {
    console.error(e);
    bot.sendMessage(msg.chat.id, 'Loi luu du lieu, anh thu lai sau.');
  });
});

async function total(msg, days, label) {
  if (!isAllowed(msg)) return;
  const p = await db();
  const [rows] = await p.execute(
    `SELECT COUNT(*) c, COALESCE(SUM(amount),0) s FROM expenses
     WHERE user_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)`,
    [msg.from.id, days]);
  bot.sendMessage(msg.chat.id, `${label}: ${rows[0].c} khoan, tong ${fmt(rows[0].s)}d`);
}

bot.onText(/\/homnay\b/, (msg) => total(msg, 0, 'Hom nay').catch(onError(msg)));
bot.onText(/\/tuan\b/, (msg) => total(msg, 6, '7 ngay qua (gom hom nay)').catch(onError(msg)));

bot.onText(/\/thang\b/, async (msg) => { try {
  if (!isAllowed(msg)) return;
  const p = await db();
  const [rows] = await p.execute(
    `SELECT COUNT(*) c, COALESCE(SUM(amount),0) s FROM expenses
     WHERE user_id = ? AND MONTH(created_at) = MONTH(CURDATE())
     AND YEAR(created_at) = YEAR(CURDATE())`, [msg.from.id]);
  bot.sendMessage(msg.chat.id, `Thang nay: ${rows[0].c} khoan, tong ${fmt(rows[0].s)}d`);
  } catch (e) { onError(msg)(e); }
});

bot.onText(/\/xuat\b/, async (msg) => { try {
  if (!isAllowed(msg)) return;
  const p = await db();
  const [rows] = await p.execute(
    `SELECT id, amount, note, created_at FROM expenses
     WHERE user_id = ? AND MONTH(created_at) = MONTH(CURDATE())
     AND YEAR(created_at) = YEAR(CURDATE()) ORDER BY created_at`,
    [msg.from.id]);
  const lines = ['id,ngay,so_tien,noi_dung'];
  for (const r of rows) {
    const d = vnDate(r.created_at);
    // Chong CSV formula injection: ghi chu bat dau bang = + - @ thi Excel
    // co the hieu la cong thuc, them dau nhay don o truoc de vo hieu.
    let note = String(r.note);
    if (/^[=+\-@\t\r]/.test(note)) note = "'" + note;
    lines.push(`${r.id},${d},${r.amount},"${note.replace(/"/g, '""')}"`);
  }
  // Ten file duy nhat theo thoi gian + pid, gui xong xoa ngay, tranh de
  // file chi phi nam lai o /tmp tren may chu dung chung.
  const path = `/tmp/chi-phi-${Date.now()}-${process.pid}.csv`;
  try {
    fs.writeFileSync(path, '\uFEFF' + lines.join('\n'));
    await bot.sendDocument(msg.chat.id, path, {}, { filename: 'chi-phi-thang-nay.csv' });
  } finally {
    fs.rmSync(path, { force: true });
  }
  } catch (e) { onError(msg)(e); }
});

bot.onText(/\/xoa\s+(\d+)/, async (msg, match) => { try {
  if (!isAllowed(msg)) return;
  const p = await db();
  const [r] = await p.execute(
    'DELETE FROM expenses WHERE id = ? AND user_id = ?', [match[1], msg.from.id]);
  bot.sendMessage(msg.chat.id, r.affectedRows ? `Da xoa khoan id ${match[1]}.` : 'Khong tim thay khoan do.');
  } catch (e) { onError(msg)(e); }
});

// Loi polling co the chua URL kem token, che token truoc khi ghi log.
bot.on('polling_error', (e) =>
  console.error('Polling error:', String(e.message).split(TOKEN).join('***')));

// Cac lenh gui tin (sendMessage) khong await: Telegram loi (nguoi dung chan
// bot, mat mang) se thanh unhandled rejection va Node >= 15 tu tat process.
// Bat o day, ghi log da che token, bot tiep tuc chay thay vi sap.
process.on('unhandledRejection', (e) =>
  console.error('Unhandled rejection:', String(e && e.message || e).split(TOKEN).join('***')));
console.log('Bot ghi chi phi da chay (polling).');
