# ZooClaw OS

A high-fidelity, fully-interactive **prototype** for an AI "digital workforce" platform aimed at small-and-medium sellers. ZooClaw OS lets an owner *hire a team of AI agents* that run the day-to-day operations of a cross-border e-commerce business — listings, ads, orders, support, reviews — without growing headcount.

This repository is the **flagship** build (cross-border commerce). It is a front-end prototype: all data is mocked, there is no backend, and it is intended for design / product demonstration.

## What's inside

Two surfaces in one app:

- **Marketing landing** (`/`) — the public-facing story: the problem, the agent team, how it works, pricing, security.
- **Operations app** (`/app/*`) — the product itself:
  - **Workbench** — a daily brief synthesized from each agent's work
  - **Chat** — conversational control of individual agents
  - **Task Center** — every job in flight, with filters
  - **Talent Market** — browse and "hire" new specialist agents
  - **Library** — a Drive-style workspace for files and outputs
  - **Customize** — built-in skills, global data sources, and connectors
  - **Billing** — a work-hours usage model with a shared hour pool
  - **Settings & Checkout**

Other touches: a reusable agent-detail drawer, an EN / 中文 language toggle backed by a lightweight i18n layer, framer-motion transitions, and recharts visualizations.

## Tech stack

- **React 19** + **Vite**
- **Tailwind CSS v3**
- **React Router v7** (HashRouter, for static single-file hosting)
- **framer-motion**, **recharts**, **lucide-react**

## Getting started

```bash
npm install
npm run dev        # start the dev server
npm run build      # production build → dist/
npm run preview    # preview the production build
npm run lint       # eslint
```

Then open the local URL Vite prints (default http://localhost:5173). The marketing landing is at `/`; the operations app is at `/#/app`.

## Notes

- **Prototype only.** Everything is mock data — there is no real authentication, persistence, or AI inference behind the UI.
- **Internationalization.** UI strings and demo data are bilingual (English / 中文). The shared string catalog lives in `src/lib/i18n.jsx`; per-page copy and translated demo values live in `src/lib/messages.local.js`.
- **Design contract.** `BUILD_CONTRACT.md` documents the design-system conventions; `FORK_RECIPES.md` documents component/layout recipes used across the build.
