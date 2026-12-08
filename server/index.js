import 'dotenv/config';
import { createDatabase, seedDemoUsersFromEnv } from './db.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 4000;
const DB_PATH = process.env.DB_PATH || 'server/data/lorrysetu.db';

const db = createDatabase(DB_PATH);
seedDemoUsersFromEnv(db, process.env);

const app = createApp({
  db,
  jwtSecret: process.env.JWT_SECRET,
  enableRateLimit: true,
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`LorrySetu Auth API running at http://127.0.0.1:${PORT}`);
});

