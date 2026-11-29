import { createApp } from './http/app.js';
import { PORT } from './config.js';

const app = createApp();

app.listen(PORT, () => {
  console.log(`Event Ticketing API running on port ${PORT}`);
});