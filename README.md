# Tend

A calm daily planner. Tend helps you pick a few things that fit today, see them by the hour, and let the rest wait: no scores, no streaks, no "late" labels.

**Live app:** https://designbymeysa.github.io/tend/

It is a front-end prototype built from the [Tend Figma file](https://www.figma.com/design/mSV0x8byNCx4aUGLm6HpNG/Tend). Everything runs in the browser and is stored in `localStorage`; there is no account or backend.

## Mobile and desktop

Every visit starts with a splash showing the Tend logo.

- **On a phone** (or any window narrower than 1100px) it is a quick splash, then the mobile app.
- **On a desktop-sized window** it asks whether to continue in **desktop mode** or **mobile mode**. Desktop mode is the laptop layout from Figma: a sidebar, a wide Today with a live focus pane, Week, and a Month grid. Mobile mode shows the phone-sized app in a phone-shaped frame. Your choice is remembered, and you can switch any time in Settings. `Ctrl K` / `⌘K` opens Capture in desktop mode.

Desktop Plan, Reflect, Profile and Settings reuse the mobile screens inside the desktop shell, because the Figma file has no laptop designs for them yet.

## What you can do

- **Today**: pick the tasks that fit, see them as Focus cards or on an hour-by-hour Timeline, and watch the day's capacity bar. Drag a timeline task to change its time.
- **Capture**: add a task in one line (`Slides for client tmrw at 3pm ~2h due fri`) or with the pickers for day, time, effort and group.
- **Focus mode**: one task in view with a timer, then a guilt-free transition (continue, rescope, split, defer, release).
- **Plan**: everything you are holding, as an overview or an All tasks list with search and filters (timed, planned, whenever, done, group).
- **Month** and **Reflect**: deadlines and commitments at a glance, and a quiet look back at the week.
- **Settings**: working hours, default focus length, quiet hours, reduce motion, CSV export and resetting the sample week.

The sample week is planned around the real date every day, so "Today" always shows the actual day.

## Run it

Requires Node 20+.

```bash
npm ci
npm run dev
```

Other scripts:

```bash
npm run build     # type-check and build to dist/
npm run preview   # serve the production build locally
```

## Project layout

```
src/
  App.tsx            splash, then the desktop or mobile app
  MobileApp.tsx      the phone layout (tab bar, sheets)
  desktop/           the desktop layout: sidebar, Today, Week, Month, focus pane
  tokens.css         design tokens taken from the Figma variables
  app.css            component and screen styles
  components/        shared UI: cards, chips, sheets, tab bar, icons
  screens/           Splash, Today, Plan, Month, Reflect, Profile, Settings, Welcome
  state/store.ts     zustand store: tasks, dates, capacity, settings (persisted)
  lib/               layout choice (shell.ts) and small helpers
public/              icons, brand marks, favicon and desktop assets (logo, plant doodle)
```

State lives in one zustand store and is saved to `localStorage` (key `tend-demo-3`). Tasks have real dates (`YYYY-MM-DD`), an optional start time, effort in minutes and a group.

### Switches worth knowing

- `WELCOME_ENABLED` in `src/state/store.ts` (currently `false`): turns on the first screen that asks whether to try Tend as a new user or with a planned sample week.
- Visiting `/#onboarding` replays the setup flow.

## Design

Colours, type, radii and depth come from the Figma variables and are defined as CSS custom properties in `src/tokens.css`. Fonts are Instrument Sans and Geist Mono (Google Fonts). Motion is subtle and switches off with the system reduced-motion setting or the in-app **Reduce motion** toggle.

## Deployment

The site is a static Vite build, served from GitHub Pages at a project URL (`base: './'` in `vite.config.ts` keeps asset paths relative).

Every push to `main` runs `.github/workflows/deploy.yml`, which installs, builds and publishes `dist/` to GitHub Pages. To deploy, merge your branch into `main`.

## Tech

React 18, TypeScript, Vite and zustand. No UI framework; styling is plain CSS with the design tokens.
