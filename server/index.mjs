import { createApp } from './app.mjs';

const PORT = Number(process.env.PORT || 8787);

createApp().listen(PORT, '0.0.0.0', () => {
  console.log(`OneAsk API listening on http://0.0.0.0:${PORT}`);
});
