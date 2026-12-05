import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { bearer } from 'better-auth/plugins';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../database/schema';
import { env } from '../env';

export const createAuth = (db: NodePgDatabase<typeof schema>) =>
  betterAuth({
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
      },
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 4,
    },
    trustedOrigins: [
      'https://api.jnaugusto.com',
      'https://jnaugusto.com',
      'https://www.jnaugusto.com',
      'https://tracking.jnaugusto.com',
      'capacitor://localhost',
      'http://localhost',
      'https://localhost',
      'http://localhost:3000',
      'http://localhost:5173',
    ],
    plugins: [bearer()],
    // Login and sign-up attempts per visitor. Cloudflare's CF-Connecting-IP is the real visitor
    // address behind the tunnel. ponytail: counts are in memory and reset on restart.
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
      customRules: {
        '/sign-in/email': { window: 60, max: 5 },
        '/sign-up/email': { window: 3600, max: 5 },
        '/forget-password': { window: 3600, max: 3 },
        '/request-password-reset': { window: 3600, max: 3 },
      },
    },
    advanced: {
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip', 'x-forwarded-for'] },
    },
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    basePath: '/auth',
  });

export type Auth = ReturnType<typeof createAuth>;
