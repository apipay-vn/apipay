# ApiPay CLI

The official command-line tool for [ApiPay](https://apipay.vn) — a payment gateway platform for Vietnamese banks.

## Installation

### Via npm (recommended)

```bash
npm install -g apipay
```

### Via curl (macOS / Linux)

```bash
curl -fsSL https://apipay.vn/install | bash
```

## Quick Start

```bash
# Interactive setup wizard — walks you through everything
apipay setup

# Or step-by-step:
apipay login                  # Authenticate (browser approval or email/password)
apipay banks:add              # Connect a bank account
apipay keys:create            # Generate your API key
apipay webhooks:add           # Register a webhook for notifications
```

## Test on your machine

Try a payment and receive its webhook on localhost, without a real bank, real money or a tunnel. After the login nothing asks a question, so a coding agent can run it too.

```bash
apipay login --email you@example.com     # Approve it in the browser
apipay sandbox                           # Test bank, API key and webhook, written to .env
apipay listen --forward-to http://localhost:3000/webhooks/apipay    # Keep this running

# Place an order in your app, then pay it from another terminal
apipay pay:simulate test_pr_...          # The publicId that your app stored with the order
```

- `apipay sandbox` writes `APIPAY_ACCESS_KEY`, `APIPAY_SECRET_KEY`, `APIPAY_WEBHOOK_SECRET` and `APIPAY_BANK_PUBLIC_ID`. It fills in missing names only, never prints a secret and can be run again safely.
- `apipay listen` signs each webhook with `APIPAY_WEBHOOK_SECRET` in the `ApiPay-Signature` header, as ApiPay does for real payments. One payment sends `transaction.in` and `payment_request.completed`, each once. If your server is down, start it and simulate a new payment.
- No checkout yet? `apipay pay:create --sandbox --amount 10000 --content ORDER1` creates a payment request to pay. It belongs to no order, so it only shows that your endpoint answers.
- To use another file, such as `.env.local`, pass `--env-path .env.local` to `sandbox`, `listen` and `pay:create`.

## Commands

### Local testing

| Command | Description |
|---------|-------------|
| `apipay sandbox` | Create a test bank, API key and webhook, and write them to `.env` |
| `apipay listen --forward-to URL` | Forward sandbox webhooks to a server on your machine |
| `apipay pay:create --sandbox` | Create a test payment request with the test key in `.env` |
| `apipay pay:simulate <ID>` | Pay a test payment request (`test_pr_...`) |

### Authentication

| Command | Description |
|---------|-------------|
| `apipay login` | Sign in by approving from an already logged-in browser or with email/password |
| `apipay logout` | Sign out and clear stored credentials |
| `apipay whoami` | Show current authenticated user |

### API Keys

| Command | Description |
|---------|-------------|
| `apipay keys:create` | Generate a new API key |
| `apipay keys:list` | List your API keys |
| `apipay keys:revoke [ID]` | Revoke an API key |

### Bank Accounts

| Command | Description |
|---------|-------------|
| `apipay banks:add` | Add a supported bank account |
| `apipay banks:list` | List connected bank accounts |
| `apipay banks:toggle <ID>` | Toggle bank active/inactive |
| `apipay banks:remove <ID>` | Remove a bank account |

### Webhooks

| Command | Description |
|---------|-------------|
| `apipay webhooks:add` | Register a webhook endpoint (defaults to all banks) |
| `apipay webhooks:list` | List registered webhooks |
| `apipay webhooks:update <ID>` | Update webhook URL, bank scope, events, timeout, or extra header |
| `apipay webhooks:toggle <ID>` | Toggle webhook active/inactive |
| `apipay webhooks:remove <ID>` | Remove a webhook |
| `apipay webhooks:history <ID>` | View delivery history |
| `apipay webhooks:resend <ID>` | Resend a failed delivery |

### Payment Requests

| Command | Description |
|---------|-------------|
| `apipay pay:create` | Generate a one-shot payment request. Reusable Commerce links are created in the dashboard (https://my.apipay.vn/integrations/commerce). |

### Metrics

| Command | Description |
|---------|-------------|
| `apipay metrics:summary` | Incoming transaction totals |
| `apipay metrics:transactions` | List recent transactions |

### Configuration

| Command | Description |
|---------|-------------|
| `apipay status` | Show setup status and configuration |
| `apipay config:get [KEY]` | Show configuration values |
| `apipay config:set KEY VALUE` | Set a configuration value |
| `apipay config:reset` | Clear all stored data |

## Global Flags

| Flag | Description |
|------|-------------|
| `--json` | Print only JSON on stdout (for scripting/CI) |
| `--quiet` / `-q` | Suppress interactive output |
| `--help` / `-h` | Show command help |
| `--version` / `-v` | Show CLI version |

## Configuration


Credentials and settings are stored in `~/.config/apipay/config.json`.

## Autocomplete

```bash
apipay autocomplete bash   # or zsh/fish
```

## For CI/CD Pipelines

Use non-interactive flags for automation:

```bash
apipay login --email user@example.com --password "$APIPAY_PASSWORD"
apipay keys:create --name my-shop
apipay webhooks:add --webhook-url https://example.com/webhooks/apipay
apipay pay:create --amount 50000 --content ORDER123 --json
apipay banks:list --json
apipay metrics:transactions --json --page 1 --limit 100
```

`keys:create` stops if you already have an API key. Add `--replace` to swap it for a new one; apps that use the old key stop working.

A live key needs two-factor authentication (2FA) on your account. Turn it on in the [dashboard](https://my.apipay.vn/settings/account?tab=credentials), run `apipay login` again, then `keys:create` asks for the 6-digit code from your authenticator app. Without a terminal, pass it with `--code 123456`. Test keys (`apipay sandbox`) need no 2FA.

`pay:create` uses your only active bank, or the one in `--bank-public-id`.

## Supported Banks

- **ACB** — Ngân hàng TMCP Á Châu
- **MB Bank** — Ngân hàng TMCP Quân đội
- **BIDV** — Ngân hàng TMCP Đầu tư và Phát triển Việt Nam
- **OCB** — Ngân hàng TMCP Phương Đông
- **VietinBank** — Ngân hàng TMCP Công Thương Việt Nam
- **VIB** — Ngân hàng TMCP Quốc tế Việt Nam
- **VPBank** — Ngân hàng TMCP Việt Nam Thịnh Vượng
- **Sacombank** — Ngân hàng TMCP Sài Gòn Thương Tín
- **PGBank** — Ngân hàng TMCP Thịnh Vượng và Phát Triển
- **Shinhan Bank** — Ngân hàng TNHH MTV Shinhan Việt Nam
- **Co-opBank** — Ngân hàng Hợp tác xã Việt Nam
- **Vietcombank** — Ngân hàng TMCP Ngoại thương Việt Nam
- **MSB** — Ngân hàng TMCP Hàng Hải Việt Nam
- **TPBank** — Ngân hàng TMCP Tiên Phong
- **Agribank** — Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam

## Development

```bash
# From the monorepo root
cd cli
npm install
npm run dev -- login          # Run a command in dev mode
npm run build                 # Compile TypeScript
npm link                      # Install locally for testing
```

## License

MIT
