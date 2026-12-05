import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * Rate limits per visitor rather than per connection.
 *
 * Traffic arrives through a Cloudflare Tunnel, so req.ip is always the cloudflared
 * container and every visitor would share one bucket. Cloudflare puts the real
 * visitor IP in CF-Connecting-IP. Requests proxied by a Cloudflare Worker (the
 * tarajes.com tools) carry Cloudflare's Worker address there instead, and the
 * Worker passes its own visitor's IP in X-Forwarded-For, so those are keyed by
 * both. X-Forwarded-For is only trusted from that Worker address, which a
 * visitor cannot fake, so nobody can dodge the limit by inventing headers.
 */
const WORKER_EGRESS = '2a06:98c0:3600::';

@Injectable()
export class ClientThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const h = req.headers ?? {};
    const edge = (h['cf-connecting-ip'] as string) || req.ip || 'unknown';
    if (edge.startsWith(WORKER_EGRESS)) {
      const forwarded = String(h['x-forwarded-for'] ?? '').split(',')[0].trim();
      return forwarded ? `${edge}|${forwarded}` : edge;
    }
    return edge;
  }
}
