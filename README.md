# Greenville Ping Pong

Landing page for Greenville Ping Pong, a social table tennis group for adults in
Greenville, South Carolina. Built with Next.js (App Router) and TypeScript.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things live

- `src/app/` - layout, page, global styles and the site icon
- `src/components/` - one component per page section
- `src/lib/site.ts` - site name and Meetup link
- `src/lib/league.ts` - league types, Elo rating math, ladder and rotating-partner tables
- `src/app/admin/` + `src/components/LeagueAdmin.tsx` - password-protected organizer tools

## League admin (`/admin`)

The organizer tracker lives at `/admin` (not linked from the public site). It
needs the env var `LEAGUE_ADMIN_PASSWORD` in `.env.local` locally and in the
Vercel project settings for production. Set it to whatever password you want,
restart/redeploy, then log in at `/admin`.

It covers the same logic as the Excel workbook: players, one-row-per-game score
entry, Elo ratings, automatic ladder, and weekly tables with the 3-game partner
rotation. Data is saved in that browser's `localStorage`; use **Data & Settings
→ Export / Import JSON** to back up or move it to another device.
