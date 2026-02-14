# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Flow Zone** (رزرو اتاق تمرکز) — A room reservation system for deep-focus/concentration rooms. The UI is entirely in Persian (Farsi) with RTL layout.

## Tech Stack

- **Next.js 16** (App Router, standalone output) with **React 19** and **TypeScript** (strict mode)
- **Tailwind CSS v4** with oklch() color model and CSS variables
- **Shadcn/ui** (new-york style) for UI primitives in `components/ui/`
- **Framer Motion** for animations, **SWR** for data fetching (12s refresh interval)
- **NodeCache** for server-side in-memory storage (7-day TTL, no database)
- **Kalameh** custom Persian font (loaded from `public/fonts/`)

## Common Commands

```bash
npm run dev       # Start dev server (port 3000)
npm run build     # Production build (standalone output)
npm run start     # Start production server
npm run lint      # Run ESLint
```

Docker:
```bash
docker compose up --build   # Build and run via Docker
```

## Architecture

### Data Flow

- **No database** — all data lives in NodeCache (in-memory, 7-day TTL). Data is ephemeral and resets on server restart.
- **Auth** — user ID and name stored in `localStorage`. User existence verified against server cache. No real auth system.
- **Data fetching** — SWR on client with manual `fetch` for mutations. Toast notifications (sonner) for feedback.

### API Routes (`app/api/`)

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/user` | POST | Create user |
| `/api/user/[id]` | GET/PUT | Fetch/update user |
| `/api/rooms` | GET | List all rooms |
| `/api/rooms/[roomId]/schedule` | GET | Weekly schedule |
| `/api/reservations` | POST | Create reservation |
| `/api/reservations/[reservationId]` | DELETE | Cancel reservation |

Cache key scheme: `user:{id}`, `reservation:{roomId}:{date}:{slotIndex}:{seatIndex}`, `user-day:{userId}:{date}`, `room-date:{roomId}:{date}`.

### Key Business Rules

- Max 1 time slot per user per day
- Cannot book past slots or past dates
- Time slots: 9-11, 11-13, 13-15, 15-17, 17-19

### Components (`components/`)

- `weekly-schedule.tsx` — Core scheduling grid (desktop grid + mobile vertical layout)
- `seat-cell.tsx` — Individual seat with states (available, own reservation, others', past)
- `reservation-modal.tsx` / `cancel-modal.tsx` — Booking confirmation dialogs
- `onboarding-modal.tsx` — First-time user name entry
- `header.tsx` — Sticky header with user name, change-name dialog, logout
- `room-card.tsx` — Room info card with expandable rules

### Lib (`lib/`)

- `types.ts` — All TypeScript interfaces (User, Room, Reservation, TimeSlot, etc.)
- `constants.ts` — Room definitions, time slots, Persian day names, seat colors
- `utils.ts` — Persian numeral conversion, date formatting, week boundary helpers, `cn()` for class merging
- `cache.ts` — Singleton NodeCache instance

## Conventions

- **Persian-first**: All UI text, numerals, and error messages are in Persian. Use `toPersianNumeral()` for number display.
- **RTL layout**: The root `<html>` is `dir="rtl"` with `lang="fa"`.
- **Path alias**: `@/*` maps to the project root.
- **Naming**: PascalCase for components, camelCase for functions, SCREAMING_SNAKE_CASE for constants.
- **Shadcn components**: Added via `npx shadcn@latest add <component>`. Config in `components.json`.
