# Contributing to im-dot

Start with a reproducible problem in a personal WeChat chat. English and Chinese reports are welcome. Include OS, Node version, installation mode, the failed step and a redacted error. Leave out account identifiers, chat content, private URLs, QR codes, tokens and logs.

Run `npm ci`, `npm run check` and `npm run site:check` with Node.js 22. Add a regression test with synthetic data. Keep the one-owner rule, same-chat replies and uncertain-send handling intact. Follow [the documentation guide](docs/maintenance.md) for product changes.

A particularly useful report tells us how long your first installation took, whether a reply arrived once on your phone and where you needed help. The full [test plan](docs/goals.md) is optional.
