import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

/**
 * Password for the Bull Board job dashboard at /queues (HTTP basic auth, any username).
 * Without QUEUES_PASSWORD set, the dashboard is not served at all.
 */
export function queuesAuth(req: Request, res: Response, next: NextFunction) {
  const password = process.env.QUEUES_PASSWORD;
  if (!password) return res.status(404).end();
  const [scheme, encoded] = (req.headers.authorization ?? '').split(' ');
  const given = scheme === 'Basic' ? Buffer.from(encoded ?? '', 'base64').toString().split(':').slice(1).join(':') : '';
  const a = Buffer.from(given);
  const b = Buffer.from(password);
  if (a.length === b.length && timingSafeEqual(a, b)) return next();
  res.set('WWW-Authenticate', 'Basic realm="queues"').status(401).end();
}
