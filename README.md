# Arev Motors

Marketing site for Arev Motors, an electric vehicle dealership in Yerevan, Armenia. Homepage, vehicle inventory, parts, tuning, services, about, and contact pages.

## Tech stack

Plain HTML, CSS, and JavaScript. No framework, no build step, no runtime dependencies, no package manager.

This is a deliberate choice, not an oversight — the site doesn't need one. There's no state to manage beyond a mobile nav toggle and some scroll-triggered animation, so a bundler/framework would add complexity (a build step, a `node_modules` tree, a dependency-update habit) without adding anything the site actually needs. If the project grows a real need for one later (a CMS integration, a cart, server-rendered content), that's a good time to reconsider — not before.

Practical effect on this README: there is no `npm install`, no build command, and no environment variables the *application* reads. The environment variables that do exist (`.env.example`) configure the **web server**, not the app.

## Project structure

```
.
├── index.html            Homepage
├── cars.html              Vehicle inventory
├── parts.html              Auto parts (filterable, searchable — informational, not a store)
├── tuning.html             Tuning categories, before/after comparison, performance visualization
├── services.html          Services
├── about.html              About Arev Motors
├── contact.html            Contact page (includes the inquiry form)
├── 404.html                Branded not-found page
├── robots.txt              Crawler rules, points at sitemap.xml
├── sitemap.xml             Static sitemap listing all 8 pages
├── css/
│   └── styles.css          All site styles (one file, organized by section)
├── js/
│   └── main.js              Nav toggle, scroll-reveal, hero parallax, parts filter/search, compare slider, stat bars, contact form
├── assets/
│   ├── favicon.svg
│   └── images/                Vehicle, parts, and tuning photography (each with a matching `-600w` variant for responsive `srcset`)
├── deploy/
│   └── nginx.conf.template   Nginx site config, filled in by setup.sh
├── setup.sh                Installs and configures Nginx on a fresh server
├── start.sh / stop.sh / restart.sh    Control the web server
├── update.sh               Pulls latest changes and reloads the server
└── .env.example             Deployment configuration template
```

Each HTML page is self-contained (its own `<svg>` icon sprite, its own `<head>`); there's no templating layer. This is the right structure for eight pages. If the page count grows significantly, revisit.

## Notable client-side features

All implemented in vanilla JS with no dependencies — see `js/main.js`.

- **Parts search & filter, synced to the URL** — `parts.html` filters its card grid by category pill and free-text search (matched against a `data-keywords` attribute on each card), entirely client-side. The active category and query are mirrored into the URL (`?category=brakes&q=pads`) via `history.replaceState`, so a filtered view is shareable and bookmarkable — reloading or pasting the link restores the same filtered state. There are no prices, cart, or checkout — parts are informational, matching the rest of the site.
- **Before/after comparison slider** — `tuning.html`'s Aero & Styling section uses one photo with two different CSS `filter` treatments (not two separate photos) behind a clip-path reveal, dragged via the Pointer Events API so it works uniformly with mouse, touch, and pen. Fully keyboard-operable (`role="slider"`, arrow keys).
- **Animated performance stat bars** — width-based bars on the Tuning page that animate in via `IntersectionObserver` when scrolled into view, respecting `prefers-reduced-motion`.
- **Scroll-reveal** — fade/rise-in animation on major sections and card grids as they enter the viewport, staggered per group, skipped entirely under `prefers-reduced-motion`.
- **Contact form, no backend required** — `contact.html`'s form builds a `mailto:` link from the entered name/email/subject/message and hands off to the visitor's own email app on submit. Nothing is transmitted from the page itself; there's no server to receive it. Required fields use native HTML5 validation (`required`, `:user-invalid` styling) rather than any JS validation library.
- **Cross-document View Transitions** — a single CSS rule (`@view-transition { navigation: auto; }`) enables the browser's native page-to-page transition animation on supporting browsers (Chrome 126+). Everywhere else it's silently ignored and pages navigate exactly as before — no JS, no fallback code needed either way.
- **Responsive images** — every content photo ships a `-600w` companion alongside the ~1000px original, wired up via `srcset`/`sizes` so narrow viewports download the smaller file instead of the desktop one.

## SEO & discoverability

- **Open Graph / Twitter Card meta** on every page (`og:title`, `og:description`, `og:image`, `twitter:card`, etc.), plus a `<link rel="canonical">`. Sharing any page link in Slack/WhatsApp/social shows a proper preview card instead of nothing. The share image (`assets/images/og-image.jpg`) is a rendered brand card, not a cropped vehicle photo — vehicle photos on this site are all portrait-oriented and don't crop cleanly to the 1200×630 social-card aspect ratio.
- **JSON-LD structured data** (`schema.org/AutomotiveBusiness`) on `index.html` and `contact.html` — address, phone, email, and hours, so this is eligible to show up properly in Google's local/Maps results. Pure metadata, no visible change.
- **`sitemap.xml` / `robots.txt`** at the project root, both pointing at `https://arevmotors.am` — update the domain in both files (and in every page's canonical/OG URLs) if the real domain ends up different.

## Local development

No install step. Any static file server works. From the project root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. (Python ships on essentially every dev machine; this avoids adding Node as a dependency just to preview HTML.)

If you use VS Code, the **Live Server** extension works too and adds auto-reload on save.

There is no separate "build" — edit the HTML/CSS/JS files directly and refresh the browser.

## Environment variables

The app itself needs none — it's static files with no secrets, no API keys, no backend.

The variables in [`.env.example`](.env.example) configure how the site is *deployed*, not how it behaves:

| Variable | Used by | Purpose |
|---|---|---|
| `DOMAIN_NAME` | `setup.sh` | Domain Nginx serves and (optionally) requests an HTTPS certificate for. Leave blank to serve by IP over HTTP only. |
| `DEPLOY_PATH` | `setup.sh` | Absolute path of the repo checkout on the server. Defaults to wherever `setup.sh` is run from. |
| `ENABLE_HTTPS` | `setup.sh` | `true` to have `setup.sh` request a free Let's Encrypt certificate via certbot. Requires `DOMAIN_NAME` to already point at the server. |
| `CONFIGURE_FIREWALL` | `setup.sh` | `true` to have `setup.sh` configure `ufw` (SSH + HTTP/HTTPS only). Set `false` if you manage firewall rules purely through your AWS Security Group. |
| `DEV_PORT` | — | Unused by any script; documented for anyone who wants a consistent local preview port. |

Before deploying:

```bash
cp .env.example .env
# edit .env
```

`.env` is gitignored — it's server-specific and never committed.

## Deployment (AWS EC2)

Target: a fresh Ubuntu 22.04/24.04 EC2 instance. (Amazon Linux works too, but `setup.sh` uses `apt`; swap in `dnf`/`yum` equivalents if you're on Amazon Linux.)

### 1. Launch and reach the instance

- Launch an Ubuntu EC2 instance.
- Security Group: allow inbound **22** (SSH), **80** (HTTP), and **443** (HTTPS).
- SSH in:
  ```bash
  ssh ubuntu@<your-instance-public-ip>
  ```

### 2. Clone and deploy

```bash
git clone https://github.com/SharaAvakian/Arev-Motors.git
cd Arev-Motors
chmod +x *.sh
./setup.sh
./start.sh
```

That's it — `setup.sh` installs Nginx, writes the site config, points it at the repo, enables the firewall (SSH/HTTP/HTTPS only), and enables Nginx to start on boot. `setup.sh` asks for `sudo` automatically (via a re-exec), so you don't need to type `sudo ./setup.sh` yourself — running it as your normal user is enough.

Visit `http://<your-instance-public-ip>` and the site should be live.

### 3. Optional: a real domain + HTTPS

Point your domain's DNS `A` record at the instance's IP first, then:

```bash
cp .env.example .env
# set DOMAIN_NAME=yourdomain.com and ENABLE_HTTPS=true in .env
./setup.sh
```

Re-running `setup.sh` is safe — it's idempotent. This time it will also request and install a Let's Encrypt certificate and configure Nginx to redirect HTTP → HTTPS. Certbot sets up its own renewal timer, so certificates renew themselves.

### Everyday operations

| Command | What it does |
|---|---|
| `./start.sh` | Starts Nginx if it's stopped, reloads it if it's already running. |
| `./stop.sh` | Stops Nginx. |
| `./restart.sh` | Full restart. |
| `./update.sh` | `git pull`s the latest commit and reloads Nginx. Run this after pushing changes to deploy them. |

Because Nginx serves the site directly from the git checkout, `./update.sh` *is* the deploy step — there's no separate build/copy stage.

### Auto-start after reboot

Handled by `setup.sh` (`systemctl enable nginx`). If the instance reboots, Nginx — and the site — comes back up on its own.

### Firewall

`setup.sh` configures `ufw` to allow only SSH, HTTP, and HTTPS, and always allows SSH *before* enabling the firewall, so a misconfiguration can't lock you out. If you'd rather rely solely on your AWS Security Group, set `CONFIGURE_FIREWALL=false` in `.env` before running `setup.sh`.

## Why no PM2 / systemd service for "the app"

This template is often requested for Node.js apps, where PM2 or a custom systemd unit keeps a process alive. There's no such process here — no server-side code runs at all. Nginx (which already ships with its own systemd service and its own process supervision) serves the files directly. Adding PM2 or a hand-written systemd unit on top would supervise a process that doesn't exist.

## Code quality

- No build step, so "does it build" reduces to "are the files valid" — verified by loading every page in a real browser and checking the console (see below).
- No dependencies to update or audit — there are none.
- CSS/JS are periodically audited for dead code (every class defined in `styles.css` is checked against actual usage in the HTML; unused rules are removed or wired up, not left in place).
- Headings follow a consistent, non-skipping hierarchy (h1 → h2 → h3) on every page for screen-reader navigation; a couple of sections got a visually-hidden `<h2>` purely to keep that hierarchy intact without changing the visible design.
- Color contrast checked against WCAG AA (4.5:1 minimum for normal text). Worst case on the site is body text on a card surface at 4.68:1; most text is well above that (body text on the page background is 5.88:1, headings 14.9:1).

## Troubleshooting

**`./setup.sh` fails at `apt-get install`**
Run `sudo apt-get update` manually first — a fresh EC2 instance's package index is sometimes stale enough that the first install fails. Then re-run `./setup.sh`.

**Browser shows "connection refused" after `./start.sh`**
Check your Security Group allows inbound port 80 (and 443 if using HTTPS). `setup.sh`'s firewall step only controls the OS firewall, not AWS's — both have to allow the traffic.

**`nginx -t` fails during setup**
Usually means another Nginx site config on the box conflicts (e.g., a previous manual setup). Check `/etc/nginx/sites-enabled/` for stray files and remove ones you don't need.

**Certbot fails with "DNS problem" or timeout**
Your domain's `A` record isn't pointed at the instance yet, or hasn't propagated. Confirm with `dig yourdomain.com`, wait for propagation, then run `sudo certbot --nginx -d yourdomain.com` manually.

**Changes pushed to GitHub aren't showing up on the live site**
Run `./update.sh` on the server — pushing to GitHub doesn't deploy by itself; the server has to pull.

**`./update.sh` fails with a merge/divergence error**
The server-side checkout has local commits or edits that don't exist on GitHub. This shouldn't happen in normal use (the server checkout should only ever be pulled from, never committed to) — if it does, decide whether to keep or discard the local changes before pulling again; don't force-reset without checking what's there first.

**Permission denied running `./setup.sh` or the others**
Run `chmod +x *.sh` once after cloning (as in the quick-start above).
