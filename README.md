# Pocket Sommelier — Backend

A lightweight proxy server that keeps your Anthropic API key secure, so users
of the app never see it.

---

## Deploy to Render (free, recommended)

1. Go to **render.com** and sign up with your GitHub account
2. Click **New → Web Service**
3. Connect your GitHub repo (push this `backend` folder to a GitHub repo first)
4. Set these values:
   - **Name:** `pocket-sommelier-api` (or anything you like)
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - `ANTHROPIC_API_KEY` → your key from console.anthropic.com
   - `ALLOWED_ORIGINS` → your Netlify URL, e.g. `https://pocket-sommelier.netlify.app`
6. Click **Create Web Service**

Render gives you a URL like `https://pocket-sommelier-api.onrender.com`
— copy this, you'll need it for the frontend.

---

## Update the frontend

In `index.html`, find this line near the top of the `<script>` section:

```js
const BACKEND_URL = 'https://YOUR-BACKEND-URL.onrender.com';
```

Replace `https://YOUR-BACKEND-URL.onrender.com` with your actual Render URL.
Then re-upload `index.html` to Netlify.

---

## Environment variables reference

| Variable | Required | Example |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | `sk-ant-api03-...` |
| `ALLOWED_ORIGINS` | Recommended | `https://pocket-sommelier.netlify.app` |
| `PORT` | No (auto-set by Render) | `3000` |

---

## Security features

- **API key never leaves the server** — the frontend calls `/api/chat` on your
  server; your key is only used server-side
- **CORS restriction** — only requests from your Netlify domain are accepted
- **Rate limiting** — max 30 requests per IP per hour to prevent abuse
- **Content size limit** — requests over 50KB are rejected
- **Token cap** — responses capped at 2,000 tokens
