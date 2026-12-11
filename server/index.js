import 'dotenv/config';
import { createDatabase, seedDemoUsersFromEnv } from './db.js';
import { createApp } from './app.js';
import { resolveJwtConfig } from './utils/jwt.js';
import { createEmailService } from './services/emailService.js';

const PORT = Number(process.env.PORT) || 4000;
const DB_PATH = process.env.DB_PATH || 'server/data/lorrysetu.db';

const jwtConfig = resolveJwtConfig({}, process.env);
if (!jwtConfig.secret) {
  console.warn(
    '[LorrySetu Auth] WARNING: JWT_SECRET environment variable is not set. Login token generation will reject requests until configured.'
  );
}

const emailService = createEmailService(process.env);
if (!emailService.isConfigured()) {
  console.warn(
    '[LorrySetu Auth] NOTICE: EMAIL_PROVIDER is not configured. Password reset email delivery will safely report unavailable until configured.'
  );
}

const db = createDatabase(DB_PATH);
seedDemoUsersFromEnv(db, process.env);

const app = createApp({
  db,
  jwtSecret: jwtConfig.secret,
  jwtExpiresIn: jwtConfig.expiresIn,
  resetTokenExpiresIn: process.env.RESET_TOKEN_EXPIRES_IN,
  appBaseUrl: process.env.APP_BASE_URL,
  emailService,
  enableRateLimit: true,
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`LorrySetu Auth API running at http://127.0.0.1:${PORT}`);
});
