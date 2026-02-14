# Flow Zone

A room reservation system for deep-focus/concentration rooms. The UI is entirely in Persian (Farsi) with RTL layout.

## Tech Stack

- **Next.js 16** (App Router, standalone output) with **React 19** and **TypeScript**
- **Tailwind CSS v4** with oklch() color model
- **Shadcn/ui** for UI primitives
- **Framer Motion** for animations, **SWR** for data fetching
- **NodeCache** for server-side in-memory storage (no database)
- **Kalameh** custom Persian font

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Docker

```bash
docker compose up --build
```

## API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/user` | POST | Create user |
| `/api/user/[id]` | GET/PUT | Fetch/update user |
| `/api/rooms` | GET | List all rooms |
| `/api/rooms/[roomId]/schedule` | GET | Weekly schedule |
| `/api/reservations` | POST | Create reservation |
| `/api/reservations/[reservationId]` | DELETE | Cancel reservation |

## Business Rules

- Max 1 time slot per user per day
- Cannot book past slots or past dates
- Time slots: 9-11, 11-13, 13-15, 15-17, 17-19
