# Arev Motors

Marketing site for Arev Motors, an electric vehicle dealership in Yerevan, Armenia. Homepage, vehicle inventory, services, about, and contact pages.

## Tech stack

Plain HTML, CSS, and JavaScript. No framework, no build step, no runtime dependencies, no package manager.

This is a deliberate choice, not an oversight — the site doesn't need one. There's no state to manage beyond a mobile nav toggle and some scroll-triggered animation, so a bundler/framework would add complexity (a build step, a `node_modules` tree, a dependency-update habit) without adding anything the site actually needs. If the project grows a real need for one later (a CMS integration, a cart, server-rendered content), that's a good time to reconsider — not before.

Practical effect on this README: there is no `npm install`, no build command, and no environment variables the *application* reads. The environment variables that do exist (`.env.example`) configure the **web server**, not the app.

## Project structure

```
.
├── index.html            Homepage
├── cars.html              Vehicle inventory
├── services.html          Services
├── about.html              About Arev Motors
├── contact.html            Contact page
├── css/
│   └── styles.css          All site styles (one file, organized by section)
├── js/
│   └── main.js              Nav toggle, scroll-reveal animation, hero parallax
├── assets/
│   ├── favicon.svg
│   └── images/                Vehicle photography
├── deploy/
│   └── nginx.conf.template   Nginx site config, filled in by setup.sh
├── setup.sh                Installs and configures Nginx on a fresh server
├── start.sh / stop.sh / restart.sh    Control the web server
├── update.sh               Pulls latest changes and reloads the server
└── .env.example             Deployment configuration template
```

Each HTML page is self-contained (its own `<svg>` icon sprite, its own `<head>`); there's no templating layer. This is the right structure for five pages. If the page count grows significantly, revisit.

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
- CSS/JS were audited for dead code before this was written (an orphaned rule from an earlier design iteration was found and removed).
- Headings follow a consistent, non-skipping hierarchy (h1 → h2 → h3) on every page for screen-reader navigation; a couple of sections got a visually-hidden `<h2>` purely to keep that hierarchy intact without changing the visible design.
- Color contrast checked against WCAG AA (body text is 7.3:1 against the background; everything else is higher).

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
