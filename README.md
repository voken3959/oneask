# OneAsk

Ask once. Get the best.

**Live site:** https://oneask.vercel.app

OneAsk adds its own private instructions to your ask, sends it to the one AI model you pick, and hands you the finished answer. Optional built-in skills, like **Humanize** or **Use examples**, are part of it. **Max agents** is the default effort level.

The instructions OneAsk adds stay on the server. They are never sent to the browser or shown in the page.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3002.

Live asks need an OpenRouter key. Either click **Connect AI** in the site and paste your own key (it stays in your browser), or add a server key to `.env`:

```bash
OPENROUTER_API_KEY=sk-or-...
```

Without a key, the sample run still works.

## Deploy on Vercel

Import this repo in Vercel. Vercel builds the Vite site to `dist` and runs the API as two functions in `api/` (`/api/config` and `/api/dispatch`).

To let every visitor run live asks, add `OPENROUTER_API_KEY` in the Vercel project's environment variables. Without it, visitors connect their own key in the site.
