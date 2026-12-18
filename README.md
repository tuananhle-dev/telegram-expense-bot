# Telegram Expense Bot

[![Tests](https://github.com/tuananhle-dev/telegram-expense-bot/actions/workflows/test.yml/badge.svg)](https://github.com/tuananhle-dev/telegram-expense-bot/actions/workflows/test.yml)

A small, self-hosted Telegram bot for recording personal expenses in Vietnamese
shorthand, backed by MySQL. Send a message like `50k cafe` or `1,5tr tien nha`
and the bot stores the amount with your note.

## Features

- Parses Vietnamese amount shorthand: `50k`, `50.000`, `1.500.000`,
  `1,500,000`, `1.5tr`, `1,5tr`, `50 nghìn`, `1 triệu`, `2 tỷ`, with optional `đ`/`đồng` suffix.
- Private chats only, and only for the Telegram user IDs you allow.
- Weekly and monthly summaries, CSV export (Vietnam timezone), delete by entry id.
- CSV formula-injection protection, temporary export files removed after sending,
  bot token redacted from error logs.
- Fails closed: the bot refuses to start without a bot token, an allowlist,
  or full MySQL credentials.

## Commands

- `50k cafe` — record an expense
- `/tuan` — last 7 days summary
- `/thang` — current month summary
- `/xuat` — export CSV
- `/homnay` — today's summary
- `/xoa <id>` — delete an entry by its id

## Setup

Requirements: Node.js 18 or newer and a MySQL database. Loading the
`.env` file automatically needs Node.js 20.12 or newer; on older Node,
export the variables in your shell or service manager instead.

1. Create a bot with [@BotFather](https://t.me/BotFather) and copy the token.
2. Find your numeric Telegram user ID (for example via @userinfobot).
3. Create a MySQL database and user for the bot.
4. Copy `.env.example` to `.env` and fill in every value. Never commit `.env`.
5. Install and run:

```bash
npm install
npm test
npm start
```

## Configuration

| Variable | Required | Purpose |
| --- | --- | --- |
| `BOT_TOKEN` | yes | Telegram bot token from BotFather |
| `TELEGRAM_USER_ID` | yes | Comma-separated allowlist of numeric user IDs |
| `MYSQL_HOST` | no | MySQL host (default `localhost`) |
| `MYSQL_PORT` | no | MySQL port (default `3306`) |
| `MYSQL_USER` | yes | MySQL user |
| `MYSQL_PASSWORD` | yes | MySQL password |
| `MYSQL_DATABASE` | yes | MySQL database name |

## Deployment notes

- Run exactly one instance per bot token. Telegram long polling allows only
  one active poller, so a second copy causes update conflicts.
- Keep `.env` outside version control and restrict who can read it on the host.
- Use a dedicated MySQL user with access only to this bot's database, and back
  up that database before upgrading.
- Test changes with a separate BotFather bot and throwaway database first.

## Tests

```bash
npm test
```

The amount parser is covered by 29 unit tests.

## License

MIT
