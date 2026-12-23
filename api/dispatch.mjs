import { createApp } from '../server/app.mjs';

// Vercel Function for POST /api/dispatch.
const app = createApp({ serveStatic: false });

export default function handler(req, res) {
  req.url = '/api/dispatch';
  return app(req, res);
}
