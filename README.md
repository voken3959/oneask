# OneAsk

Ask once. Get the best.

**Live site:** https://oneask.vercel.app

OneAsk adds its own private instructions to your ask, sends it to the one AI model you pick, and hands you the finished result. **Max agents** is the default effort level.

- **20 built-in skills**, like **Humanize**, **Use examples** or **Cite sources**.
- **9 output types**: a written answer, a code script, a video script, an email, a social post, a plan, a table, JSON or a structured document.
- **Your own AI key, straight from the maker**: OpenAI, Anthropic, Google Gemini, xAI, DeepSeek and Perplexity. OpenRouter is optional and only needed for other model IDs.

The instructions OneAsk adds stay on the server. They are never sent to the browser or shown in the page.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3002.

To run live asks, click **Connect AI** in the site and paste your key for the maker of the model you pick. Keys stay in your browser, one per maker.

You can also add server-side keys to `.env`. Any maker you set works for every visitor without a browser key:

```bash
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...
GEMINI_API_KEY=...
XAI_API_KEY=...
DEEPSEEK_API_KEY=...
PERPLEXITY_API_KEY=...
OPENROUTER_API_KEY=...   # optional, for other model IDs
```

Without a key, the sample run still works.

## Deploy on Vercel

Import this repo in Vercel. The build is `npm run build` to `dist`, and the API runs as two functions in `api/` (`/api/config` and `/api/dispatch`).

To let every visitor run live asks on your keys, add any of the environment variables above in the Vercel project's settings. Without them, visitors connect their own key in the site.
