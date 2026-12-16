# create-digital-menu

Scaffold a digital menu storefront in one command: Astro 7, Tailwind v4, typed
data contract (Zod), cart/WhatsApp checkout, and a smoke-test gate.

## Usage

```bash
npm create digital-menu [dir]
```

Examples:

```bash
npm create digital-menu            # current directory (must be empty)
npm create digital-menu my-menu    # ./my-menu
```

Options:

| Option | Description |
| --- | --- |
| `--upstream <url>` | Git URL registered as the `upstream` remote (template origin for updates) |
| `--no-git` | Skip `git init` and the initial commit |
| `-h`, `--help` | Show help |

## What you get

- `template/` copied verbatim into your directory — pages, storefront domain code, fixtures, docs
- `package.json` renamed after your folder
- `.template.json` provenance record (template name + version)
- `git init` + initial commit, plus an `upstream` remote when the template URL is known

## After scaffolding

```bash
cd my-menu
pnpm install
pnpm dev
```

1. Set your brand: `src/styles/tokens.css` (colors + fonts)
2. Set static site & landing config: `src/data/config/` (`landing.json`, `decorations.json`) — always loaded locally at build time, even in API mode
3. Set dynamic catalog & business data: `src/data/api/` (`menu.json`, `settings.json`, `combos.json`, `promotions.json`, `gallery.json`, `flyers.json`, `enlaces.json`)
4. Read `doc/template-guide.md` — which files are yours, which are template core

## Data modes (`PUBLIC_DATA_MODE`)

- **Local mode (default)**: omits `PUBLIC_DATA_MODE` (or sets `PUBLIC_DATA_MODE=local`). Reads all `src/data/api/*.json` fixtures and `src/data/config/*.json` locally.
- **API mode (`PUBLIC_DATA_MODE=api`)**: fetches the 7 dynamic endpoints (`/public/settings`, `/public/menu`, `/public/combos`, `/public/promotions`, `/public/gallery`, `/public/flyers`, `/public/enlaces`) from `PUBLIC_API_URL` (supporting Google Apps Script Web App `POST text/plain` `{ token: null, method: 'GET', path, payload: {} }`), while `src/data/config/` (`landing` and `decorations`) stays local.
- Optional fallback: set `PUBLIC_API_ALLOW_FALLBACK=true` only if transport errors should fall back to defaults instead of failing the build. Every payload is strictly validated with Zod.

## Updates

```bash
git fetch upstream
git merge upstream/vX.Y.Z
```

Protected app-zone files (`src/data/api/**`, `src/styles/**`,
`scripts/smoke-data.json`, `public/**`) are marked `merge=ours` in
`.gitattributes` — your content wins during merges.

## Requirements

- Node >= 20
