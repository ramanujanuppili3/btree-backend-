import dotenv from 'dotenv';
import { createApp } from './app.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const app = createApp();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Spiritual Tree API listening on http://0.0.0.0:${PORT}`);
});
