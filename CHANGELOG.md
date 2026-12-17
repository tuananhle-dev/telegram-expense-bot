# Changelog

## Unreleased

- Update GitHub Actions to Node 24-native majors (checkout v7,
  setup-node v7) to clear the Node 20 deprecation warning, and add
  monthly Dependabot updates for GitHub Actions.
- Parse spelled-out Vietnamese units (`50 nghìn`, `50 ngàn`, `1 triệu`,
  with or without diacritics) instead of recording the bare number, and
  drop a trailing currency suffix (`50kđ`, `50000vnd`) from the note.

- Fix a startup race where a second message arriving during database
  initialization could fail on a fresh database, and keep the bot running
  when a Telegram send fails instead of crashing on an unhandled rejection.
- Add GitHub Actions test workflow for Node.js 20 and 22.
- Add contributing guide and deployment notes.

## 1.0.0 — 2026-12-14

- Initial public release.
- Record expenses from Vietnamese shorthand messages.
- Weekly and monthly summaries, CSV export, and delete-last-entry command.
- Private-chat and allowlist checks, CSV formula-injection protection, and
  fail-closed startup when required configuration is missing.
