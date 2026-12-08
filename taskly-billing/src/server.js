import { createApp } from './app.js';

const port = Number(process.env.PORT) || 3001;
createApp().listen(port, () => {
  console.log(`Taskly Billing running → http://localhost:${port}`);
});
