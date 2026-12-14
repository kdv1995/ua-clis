# Contributing to ua-clis

Thanks for helping make Ukrainian APIs usable from the terminal and by AI agents.

## Setup

```bash
pnpm install
pnpm -r build
pnpm -r test   # mock-only, no network, no keys needed
```

Requires Node >= 20 and pnpm 10.

## Adding a new platform

1. Copy `packages/novaposhta` to `packages/<platform>` and rename the package to `@ua-cli/<platform>`.
2. Keep the shared contract (see the root README, "Conventions for adding a CLI"):
   - JSON on stdout, JSON errors on stderr, exit codes `0/1/2/3`;
   - credentials read lazily inside `async` service methods;
   - `--raw` on every command, `--confirm` on every money/state-changing command;
   - a generic `call` command.
3. Add a `README.md` with a command table and a `.env.example` (empty values only).
4. Add mock-only tests (mock `HttpClient`). Never commit real responses containing personal data.
5. Add a row to the root README table and the key to the root `.env.example`.

## Fixing an endpoint

Ukrainian APIs change often. If a command breaks, link the official docs in your PR and
add or update a test that would have caught it.

## Pull requests

- One platform or fix per PR.
- `pnpm -r build && pnpm -r test` must pass (CI runs both on Node 20 and 22).
- Never commit `.env` files, tokens or real customer data.
