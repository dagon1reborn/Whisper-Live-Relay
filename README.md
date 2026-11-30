# Live WebSocket Relay Server (Render Free Tier)

This folder contains a lightweight, zero-persistence WebSocket relay server ready to deploy on **Render.com** for free. It forwards live messages between connected phones without saving or logging any message contents.

## How to Get Your `wss://` Link (Step-by-Step)

1. **Unzip this folder** on your computer.
2. **Upload it to GitHub:**
   - Sign in (or create a free account) at [github.com](https://github.com/).
   - Click **New** (or **+ → New repository**), give it a name like `whisper-live-relay`, and click **Create repository**.
   - Click **uploading an existing file**, drag all the files from this unzipped folder (`server.js`, `package.json`, `render.yaml`, `.gitignore`, `README.md`) into the page, and click **Commit changes**.
3. **Deploy on Render (Free):**
   - Sign in (or create a free account) at [render.com](https://render.com/) using your GitHub account.
   - Click **New +** → **Web Service**.
   - Select your `whisper-live-relay` GitHub repository.
   - Make sure these settings are selected:
     - **Runtime:** `Node`
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
     - **Instance Type:** **Free**
   - Click **Create Web Service**.
4. **Copy your `wss://` link:**
   - Wait 1–2 minutes until the status at the top says **Live**.
   - Copy the URL Render gives you (it looks like `https://whisper-live-relay.onrender.com`).
   - Replace `https://` with `wss://`—for example:
     `wss://whisper-live-relay.onrender.com`
   - Paste that `wss://` link into your app.

## Good to Know

- **Free-tier sleep:** On Render's free plan, if nobody uses the server for 15 minutes, it goes to sleep and takes ~30–50 seconds to wake up on the next connection. Once connected, it stays awake while WebSocket messages are active.
- **Room / Chamber support:** Clients can connect to `wss://your-app.onrender.com` (shared default room), `wss://your-app.onrender.com?room=YOUR_CODE`, or send `{"type":"join","room":"YOUR_CODE"}` after connecting.
