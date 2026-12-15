# Contributing

Thanks for your interest in improving Telegram Expense Bot.

## Before you start

- Open an issue first for larger changes so the direction can be agreed.
- Never include a real bot token, Telegram user ID, or database credential
  in an issue, commit, screenshot, or test fixture.
- Keep the bot private-by-default: private chats only, allowlisted users only,
  and fail closed when required configuration is missing.

## Development

Requirements: Node.js 18 or newer.

```bash
npm test
```

The amount parser is covered by unit tests in `amount.test.js`. Please add a
test for every parsing change, including the exact message format a user would
send. Changes to commands or storage should describe how they were verified
against a throwaway bot and database, never a production one.

## Pull requests

- Keep each pull request to one change.
- Explain the user-visible behaviour before and after.
- Make sure `npm test` passes.
