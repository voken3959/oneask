import { createApp } from '../server/app.mjs';

// Vercel Function for GET /api/config.
const app = createApp({ serveStatic: false });

export default function handler(req, res) {
  req.url = '/api/config';
  return app(req, res);
}
