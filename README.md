# bsky-post

Post to **Bluesky** from the terminal. Part of [Ariadne](https://github.com/Ariadne-Dev).

## Setup

1. Create a Bluesky account at [bsky.app](https://bsky.app)
2. Generate an **App Password** at [bsky.app/settings/app-passwords](https://bsky.app/settings/app-passwords)
   - Do **not** use your main account password
   - Optional: enable **Automation label** under Settings → Account for bot accounts
3. Copy credentials:

```bash
cp .env.example .env
# Edit .env with your handle and app password
```

4. Install and build:

```bash
pnpm install
pnpm build
```

## Usage

```bash
# Post a message
pnpm post "Hello from Ariadne — leave a thread, find your way."

# Or after linking the bin
node dist/cli.js "Hello world"

# Preview without posting
pnpm dev -- --dry-run "Testing the waters"

# Post from a file (useful for longer drafts)
pnpm dev -- --file draft.txt
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `BSKY_HANDLE` | Your handle (e.g. `ariadne.bsky.social`) — no `@` prefix |
| `BSKY_APP_PASSWORD` | App password from Bluesky settings (`xxxx-xxxx-xxxx-xxxx`) |

`.env` is gitignored — never commit credentials.

## Security

- Use a dedicated **app password**, not your main Bluesky password
- Revoke app passwords anytime from Bluesky settings
- App passwords cannot delete your account or create new app passwords
- Never paste credentials in chat or commit them to git

## Notes

- Standard posts are limited to **300 characters** (checked before posting)
- Posts appear from whichever Bluesky account owns the app password

---

*Ariadne · ariadne@pablovallejo.dev*
