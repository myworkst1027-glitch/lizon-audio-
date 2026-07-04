# Deployment Guide — LIZON AUDIO ROOM

This guide deploys the backend to **Render** and the frontend to **Netlify**, using **MongoDB Atlas** as the database.

---

## 1. Database — MongoDB Atlas

1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a user with a strong password.
3. Under **Network Access**, add `0.0.0.0/0` (or Render's static IPs if you want to lock it down further).
4. Copy your connection string — it looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/lizon-audio-room
   ```

---

## 2. Backend — Render

1. Push this repository to GitHub.
2. In Render, click **New → Web Service** and connect the repo.
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance type:** Free (or Starter for always-on)
4. Add environment variables (Settings → Environment):

   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `MONGO_URI` | your Atlas connection string |
   | `JWT_SECRET` | a long random string |
   | `CLIENT_ORIGIN` | `https://your-app.netlify.app` (add your Netlify URL after step 3) |
   | `ROOM_INACTIVE_CLEANUP_MINUTES` | `120` |
   | `MAX_MEMBERS_PER_ROOM` | `50` |
   | `MAX_QUEUE_SIZE` | `100` |
   | `RATE_LIMIT_WINDOW_MS` | `60000` |
   | `RATE_LIMIT_MAX` | `100` |

5. Deploy. Once live, note your backend URL, e.g. `https://lizon-audio-room-backend.onrender.com`.
6. A `render.yaml` blueprint is included at the repo root if you prefer **New → Blueprint** instead of manual setup.

> **Free tier note:** Render's free web services spin down after inactivity, causing a ~30s cold-start delay on the first request. Upgrade to a paid instance for an always-on backend, or use a lightweight uptime pinger.

---

## 3. Frontend — Netlify

1. In Netlify, click **Add new site → Import an existing project** and connect the same repo.
2. Configure (or let `netlify.toml` at the repo root auto-configure):
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `frontend/dist`
3. Add environment variables (Site settings → Environment variables):

   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://lizon-audio-room-backend.onrender.com/api` |
   | `VITE_SOCKET_URL` | `https://lizon-audio-room-backend.onrender.com` |

4. Deploy. Netlify gives you a URL like `https://lizon-audio-room.netlify.app`.
5. **Go back to Render** and set `CLIENT_ORIGIN` to this exact Netlify URL (comma-separate multiple origins if needed, e.g. custom domain + Netlify subdomain), then redeploy the backend so CORS allows it.

---

## 4. Post-deploy checklist

- [ ] Open the Netlify URL, create a room, confirm the listener count loads (validates `VITE_API_URL`).
- [ ] Paste a YouTube link into the queue and confirm it plays (validates YouTube IFrame API + CSP).
- [ ] Open the room URL in a second browser/incognito window, confirm it joins and audio position matches (validates Socket.IO connection + CORS).
- [ ] Send a chat message from both windows.
- [ ] Refresh one tab and confirm it rejoins with correct playback position.
- [ ] Check Render logs for `✅ MongoDB connected` and `🚀 LIZON AUDIO ROOM server listening`.

---

## 5. Custom domain (optional)

- **Netlify:** Site settings → Domain management → Add custom domain, follow DNS instructions.
- **Render:** Settings → Custom Domain, add a CNAME pointing to your Render service.
- Remember to update `CLIENT_ORIGIN` on the backend and `VITE_API_URL`/`VITE_SOCKET_URL` on the frontend whenever domains change, then redeploy both.

---

## 6. Scaling notes

- Socket.IO on Render's free/single-instance plan works out of the box. If you scale to multiple backend instances, add the `@socket.io/redis-adapter` and a Redis instance so real-time events broadcast across all instances.
- MongoDB Atlas free tier (M0) is sufficient for moderate traffic; the app's cleanup job removes inactive rooms automatically to keep storage low.
