# Arev Motors — Digital Ecosystem

Arev Motors imports premium Chinese-manufactured EVs. This repo is **not just a website** — it's the
full digital infrastructure connecting the company to its customers, vehicles, parts, services,
employees, and communication channels (WhatsApp, Telegram, Instagram, Facebook, and more) as one
connected system instead of separate silos.

If you're new here — especially if you haven't worked on a full-stack, full-system project like this
before — **start with [Quickstart](#quickstart--get-it-running-on-your-machine)**. Everything else in
this doc is context you can come back to.

## Contents

- [Where we are right now](#where-we-are-right-now)
- [The bigger picture](#the-bigger-picture)
- [How the pieces connect](#how-the-pieces-connect)
- [Why it's built this way](#why-its-built-this-way)
- [Repo structure](#repo-structure)
- [Quickstart — get it running on your machine](#quickstart--get-it-running-on-your-machine)
- [Adding your own section (parts, services, etc.)](#adding-your-own-section-parts-services-etc)
- [Command cheat-sheet](#command-cheat-sheet)

---

## Where we are right now

| App | Owns | Status |
|---|---|---|
| `accounts` | Custom User model, login, `is_employee` flag | ✅ Built |
| `customers` | Customer identity, optionally linked to a User | ✅ Built |
| `vehicles` | Brand, model, and Vehicle — VIN lives here, validated | ✅ Built |
| `parts` | Compatibility-aware catalog, inventory, suppliers, transaction history | ⬜ Planned |
| `services` | Service catalog, requests, work orders — customer + vehicle + parts + employee | ⬜ Planned |
| `payments` | Payments and orders tied to services/parts | ⬜ Planned |
| `devices` | Connected-vehicle device ↔ VIN ↔ customer, telemetry, subscriptions | ⬜ Planned |
| `communications` | Unified conversation history across every channel, tied to one Customer | ⬜ Planned |
| `automation` | Internal employee workflows, approvals, proactive notification logic | ⬜ Planned |
| `core` | Shared base fields and utilities other apps build on | ⬜ Planned |

Frontend: a React (Vite + TypeScript) app is scaffolded and running, not yet wired up to call the
Django API.

Infra: Postgres and Redis run locally via Docker Compose. The CI/CD pipeline (GitHub Actions → AWS
EC2) shown below is **planned, not built** — deploys today would still be manual.

Open decision, not a blocker yet: whether normal (non-technical) employees eventually get a
custom-built interface, or whether the `automation` app itself becomes their interface, with Django
Admin staying reserved for technical/super-admin use only. Doesn't need answering until there's
enough built to need a real employee-facing screen.

---

## The bigger picture

Don't think of this as "a website for a car importer." Think of it as **the digital infrastructure
for a vehicle-importing company.** The website is the public/customer-facing core; the backend is the
central system connecting customers, vehicles, VINs, services, parts, employees, communications, and
automation.

**The spine holding it together:**

```text
User → Account → Customer status → Vehicle(s) → VIN(s) → Parts → Services → Requests
     → Communication history → Payments → Internal workflows
```

A few principles that shape every design decision in this repo:

- **Customers vs. non-customers matters.** A visitor can browse → register an account → request paid
  services as a non-customer → an existing customer gets certain services free → a user can later be
  recognized as a customer **without creating a new account.** That's why `User` (login) and
  `Customer` (business identity) are two separate models, not one.
- **VIN is a first-class entity, not a text field.** It's the link between customer, vehicle,
  compatible parts, and service history — so it's validated as a real 17-character VIN, not free text.
- **Parts must be compatibility-aware.** A customer should never see a giant generic parts catalog —
  only what's compatible with their specific vehicle.
- **Permissions are centralized**, not hardcoded independently into each feature.
- **Design for growth.** More brands, parts, employees, services, comms channels, and branches are
  expected — avoid hardcoded assumptions.
- **Connected in-car devices** are a planned future layer — another data source feeding the same
  central platform, not a separate tracking app. Goal: shift from reactive ("customer calls when
  something's wrong") to proactive ("system notices the vehicle is due for service and offers to book
  it").

---

## How the pieces connect

### Request flow — what happens on every request

Every entry point — a customer's browser, an employee's browser, a connected-vehicle device, or an
inbound WhatsApp/Telegram message — converges on the same gateway and the same Django API, so nothing
becomes its own silo.

```mermaid
flowchart TD
    CB["Customer Browser<br/><small>react app</small>"] --> NGINX
    EB["Employee Browser<br/><small>react app</small>"] --> NGINX
    VD["Connected Vehicle Device<br/><small>future hardware</small>"] --> NGINX
    NGINX["Nginx<br/><small>reverse proxy</small>"] -->|static build| REACT["React<br/><small>Vite + TypeScript</small>"]
    NGINX -->|"/api/* requests"| DJANGO["Django REST API<br/><small>Gunicorn</small>"]
    COMMS["Communication Channels<br/><small>WhatsApp · Telegram · IG · FB · Email</small>"] -->|inbound webhook| DJANGO
    DJANGO -->|reads / writes| PG[("PostgreSQL<br/>system of record")]
    DJANGO -->|cache + sessions| REDIS[("Redis<br/>cache · sessions · broker")]
    REDIS -->|job queue| CELERY["Celery Workers<br/><small>automation, notifications</small>"]
    CELERY -->|writes results| PG
    CELERY -.->|sends notifications| COMMS
```

Celery closes the loop: it writes results back to Postgres, and pushes proactive notifications (a
service reminder, a warranty event) back out through whichever channel the customer used.

### Deploy flow — what happens between a push and a live change

A separate mechanism from the one above — this is **planned**, not built yet. Deploys today still
happen the stage-one way (SSH in, `git pull`, restart).

```mermaid
flowchart LR
    DEV["You + Coworker<br/><small>commits, PRs</small>"] -->|push| GH["GitHub<br/><small>Hzortech/arevmotors</small>"]
    GH -->|triggers| GA["GitHub Actions<br/><small>test → build → deploy</small>"]
    GA -->|deploys| EC2["AWS EC2<br/><small>Docker containers</small>"]
```

A fuller, visually designed version of both diagrams (with hover-friendly styling) is published here:
**[Arev Motors Blueprint](https://claude.ai/code/artifact/c85d1bbc-37ab-46cc-9aea-5e4198d0f0ab)**.

---

## Why it's built this way

Quick rundown of the technical choices, and the reasoning behind each one:

- **Django + Django REST Framework** for the backend — mature, batteries-included, strong admin
  interface for early development, and a natural fit for the "one central system" requirement.
- **A custom `User` model from day one** (`accounts.User`, extending `AbstractUser`) — Django strongly
  recommends this be decided before real data exists, since swapping it later is painful. It adds one
  field so far: `is_employee`, distinguishing internal staff from public accounts.
- **`Customer` is separate from `User`** — see [The bigger picture](#the-bigger-picture) above. The
  link between them is optional (`OneToOneField(..., null=True)`), so a customer can exist in business
  records before ever creating an account, and vice versa.
- **VIN validated with a real format check** (17 characters, excluding the letters `I`, `O`, `Q` —
  which real-world VINs never contain, to avoid confusion with `1` and `0`) rather than trusted as
  free text.
- **React + Vite + TypeScript** for the frontend — Vite is the current standard for a fast dev
  experience without the complexity of a full framework like Next.js (unnecessary here since Django
  already owns the API/backend). TypeScript catches data-shape mistakes before they become runtime
  bugs, which matters more once two people are touching the codebase.
- **PostgreSQL** as the actual database — this is where every permanent business record lives.
  ("SQL" isn't a database itself, it's just the query language Postgres understands.)
- **Redis** is *not* for permanent storage — it's for fast, short-lived things: caching, login
  sessions, and the queue Celery workers pull background jobs from.
- **`django-environ`** reads configuration (`SECRET_KEY`, database credentials, etc.) from a local
  `.env` file instead of hardcoding it into `settings.py` — each developer has their own `.env`
  (git-ignored), generated from the shared `.env.example` template.
- **Docker Compose** runs Postgres and Redis locally, so nobody has to manually install/configure a
  database on their own machine — one command (`docker compose up -d`) gets both running identically
  for everyone.

---

## Repo structure

```text
product_2/                          ← repo root
├── .git/, .gitignore, .github/workflows/, README.md, LICENSE, requirements.txt
└── Arev-Motors-dj+rt+bck/          ← the actual project code lives here
    ├── backend/                     Django project
    │   ├── manage.py
    │   ├── requirements.txt         (real, pip-freeze-generated — the one actually used)
    │   ├── config/                  settings, urls, wsgi/asgi
    │   ├── accounts/                custom User model
    │   ├── customers/                Customer model
    │   ├── vehicles/                Brand, VehicleModel, Vehicle (+ VIN)
    │   └── arevmotors_website/      generated default app (not yet in active use)
    ├── frontend/                     React + Vite + TypeScript app
    ├── infra/                        Docker/Kubernetes/Nginx configs (mostly empty so far)
    ├── docs/                         architecture notes
    ├── scripts/                      helper scripts
    ├── docker-compose.yml            local Postgres + Redis
    └── .env.example                  template for your own .env
```

There are **two `requirements.txt` files** on purpose right now: the one at the repo root
(`product_2/requirements.txt`) is a broader "everything this project will eventually need" list; the
real one actually installed is `Arev-Motors-dj+rt+bck/backend/requirements.txt` — **use that one** when
setting up your environment (see Quickstart below).

---

## Quickstart — get it running on your machine

Written for someone who hasn't set up a project like this before — every step explains *why*, not just
*what*.

### 1. What you need installed first

- **Python 3.10+** — the backend language
- **Node.js 18+** (includes `npm`) — for the frontend
- **Docker** (Docker Desktop, or plain Docker Engine + the `docker compose` plugin) — runs Postgres
  and Redis for you, so you don't install them by hand
- **Git**

### 2. Clone the repo

```bash
git clone git@github.com:Hzortech/arevmotors.git
cd arevmotors
```

### 3. Start the databases

Postgres and Redis run in containers — this one command brings both up:

```bash
cd Arev-Motors-dj+rt+bck
docker compose up -d
docker compose ps
```

You should see `postgres` and `redis` both listed as running. If `docker compose` isn't found or
errors, make sure Docker is actually running (open Docker Desktop, or on Linux: `sudo systemctl status
docker` should say `active`).

### 4. Set up the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip setuptools wheel
pip install -r requirements.txt
```

That last command reads `backend/requirements.txt` (the real one — see the note in
[Repo structure](#repo-structure)) and installs Django, DRF, and everything else this app needs.

### 5. Create your own `.env`

This file holds secrets and machine-specific settings, so it's never committed — everyone makes their
own from the template:

```bash
cp ../.env.example .env
```

Then generate your own secret key:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Open `.env` in your editor and replace `change-me-generate-your-own` with what that command printed.
Leave the rest of the file as-is — the database/Redis URLs already match `docker-compose.yml`.

### 6. Set up the database tables

```bash
python manage.py migrate
```

This creates all the tables (users, customers, vehicles, etc.) inside the Postgres container from
Step 3.

### 7. Create your own admin login

```bash
python manage.py createsuperuser
```

Answer the prompts (username, email, password) — this is your personal login for the Django admin,
not shared with anyone else.

### 8. Start the backend server

```bash
python manage.py runserver
```

Open `http://127.0.0.1:8000/admin/` in your browser and log in with what you just created. You should
see sections for **Accounts**, **Customers**, and **Vehicles** in the sidebar — if you do, the backend
is fully working.

### 9. Start the frontend (in a *second* terminal, keep the backend running)

```bash
cd Arev-Motors-dj+rt+bck/frontend
npm install
npm run dev
```

It'll print a local address, usually `http://localhost:5173` — open that to see the React app.

**You're set up.** Backend running on port 8000, frontend on port 5173, both talking to the same local
Postgres/Redis.

---

## Adding your own section (parts, services, etc.)

Every Django app so far (`accounts`, `customers`, `vehicles`) followed the same pattern — use it as
your template for `parts`, `services`, or whatever you're building:

1. **Create the app:**
   ```bash
   python manage.py startapp yourappname
   ```
2. **Write the model(s)** in `yourappname/models.py` — define what fields/relationships this thing
   has. Look at `vehicles/models.py` for a real example, including how to link to another app's model
   (it imports `Customer` from the `customers` app).
3. **Register it with the admin** in `yourappname/admin.py` — copy the pattern from
   `vehicles/admin.py` (`@admin.register(...)` + a `list_display`/`search_fields` config) so you can
   see and edit your data through the browser immediately.
4. **Add it to `INSTALLED_APPS`** in `backend/config/settings.py` — Django won't know your app exists
   otherwise.
5. **Create and apply the migration:**
   ```bash
   python manage.py makemigrations yourappname
   python manage.py migrate
   ```
6. **Check it worked** — refresh `http://127.0.0.1:8000/admin/`, your new app's section should appear
   in the sidebar.

If your model needs to relate to something in another app (e.g., a `Part` that's compatible with a
`VehicleModel`), import that model at the top of your `models.py` the same way `vehicles/models.py`
imports `Customer`, and use a `ForeignKey` or `ManyToManyField` to connect them — that's exactly how
this whole system is meant to stay interconnected instead of becoming separate silos. When in doubt
about where something belongs or how it should connect, check the [entity chain](#the-bigger-picture)
above, or ask.

---

## Command cheat-sheet

Once everything's set up, this is what you'll actually type day to day.

**Backend** (from `Arev-Motors-dj+rt+bck/backend`, with `.venv` activated):

```bash
source .venv/bin/activate       # activate the environment (start of every session)
docker compose up -d            # (run from Arev-Motors-dj+rt+bck/) start Postgres + Redis
python manage.py runserver      # start the backend
python manage.py makemigrations # after changing any models.py
python manage.py migrate        # apply pending migrations
```

**Frontend** (from `Arev-Motors-dj+rt+bck/frontend`):

```bash
npm run dev                     # start the frontend dev server
```

**Git** (from the repo root, `product_2/`):

```bash
git status                      # see what's changed
git add -A
git commit -m "describe what you did"
git push origin main
```
