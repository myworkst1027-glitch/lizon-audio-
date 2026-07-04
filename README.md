# 🎧 LIZON AUDIO ROOM

A premium, real-time synchronized YouTube audio listening platform. Create a room, share a 6-digit code, and everyone hears the exact same moment together — with live chat, a shared queue, and drift-corrected playback sync.

![status](https://img.shields.io/badge/status-production--ready-7C6CFF)
![node](https://img.shields.io/badge/node-%3E%3D18-33E1ED)

---

## ✨ Features

- **Instant rooms** — create a private room or join by 6-digit code, no account required
- **Real-time sync engine** — Socket.IO drives host-authoritative playback with automatic drift correction for every listener
- **Shared queue** — paste any YouTube link, auto-play the next track, reorder-free FIFO queue
- **Live chat** — emoji picker, typing indicators, join/leave system messages
- **Presence** — live member list, online indicators, automatic host handoff if the host disconnects
- **Premium UI** — dark glassmorphism theme, liquid-wave loading animation, smooth Framer Motion transitions
- **PWA** — installable, offline app-shell caching
- **Mobile-first** — fully responsive down to small phones

## 🏗️ Architecture

```
lizon-audio-room/
├── backend/                 # Node.js + Express + Socket.IO + MongoDB
│   ├── config/db.js          # Mongoose connection
│   ├── models/                # Room, Message schemas
│   ├── controllers/           # REST handlers
│   ├── routes/                 # Express routers
│   ├── middleware/            # rate limiting, validation, error handling
│   ├── socket/socketHandler.js # ⭐ real-time sync engine
│   ├── utils/                 # room codes, YouTube URL parsing, cleanup job
│   └── server.js
├── frontend/                # React 18 + Vite + Tailwind + Framer Motion
│   └── src/
│       ├── context/            # UserContext (guest identity), RoomContext (sync state)
│       ├── hooks/useYouTubePlayer.js  # ⭐ YouTube IFrame API + drift reconciliation
│       ├── components/         # Landing, Room, Player, Chat, Common
│       ├── pages/               # Landing, Room, NotFound
│       └── services/            # REST client, Socket.IO client
├── netlify.toml
├── render.yaml
└── README.md
```

## 🔄 How synchronization works

1. The **host's** client is the only one allowed to emit `playback:play`, `playback:pause`, `playback:seek`, `playback:next/previous`.
2. The server stores `{ isPlaying, currentTime, lastUpdated }` on the room and **projects forward** from `lastUpdated` using elapsed wall-clock time, so a client that joins 90 seconds after a "play" event still lands on the correct timestamp.
3. Every playback event is broadcast to the room as `playback:sync` with a `serverTime` stamp; each client compensates for its own round-trip latency before reconciling.
4. Non-host clients poll `playback:resync_request` every few seconds and again on tab-focus, so drift never compounds silently.
5. If local player time and the projected server time diverge by more than ~1.5s, the client hard-seeks instead of trying to "catch up" gradually (YouTube's iframe API doesn't reliably support fine-grained playback-rate nudging across browsers).

## 🚀 Quickstart (local development)

### Backend
```bash
cd backend
cp .env.example .env    # fill in MONGO_URI at minimum
npm install
npm run dev              # http://localhost:5000
```

### Frontend
```bash
cd frontend
cp .env.example .env    # point at your local backend
npm install
npm run dev              # http://localhost:5173
```

Open two browser windows at `http://localhost:5173`, create a room in one, join it with the code in the other, and paste a YouTube link to see sync in action.

## 📦 Tech stack

| Layer | Stack |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, React Router, React Icons |
| Backend | Node.js, Express, Socket.IO, express-validator, express-rate-limit, Helmet |
| Database | MongoDB + Mongoose |
| Playback | YouTube IFrame Player API (official, ToS-compliant — no downloading/restreaming) |
| Deployment | Netlify (frontend) + Render (backend) |

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full production deployment guide.

## 🔐 Security notes

- All YouTube input is parsed server-side (`utils/youtube.js`) — only valid 11-character video IDs extracted from recognized YouTube URL patterns are accepted.
- Chat and room-name/username inputs are length-capped, trimmed, and validated with `express-validator`.
- Host-only actions (play/pause/seek/skip/queue removal) are re-checked against the database on every socket event — a client can't spoof host control just by hiding UI buttons.
- REST endpoints are rate-limited; room creation has a stricter limit to deter spam.
- Helmet sets standard security headers; CORS is locked to `CLIENT_ORIGIN`.

## 📄 License

MIT — build on it freely. This project uses the official YouTube IFrame Player API and does not download, restream, or bypass any YouTube content protections.
