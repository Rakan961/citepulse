import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata',
  'metadata.google.internal',
  'metadata.goog',
  'instance-data',
  'kubernetes.default',
  'kubernetes.default.svc'
]);

const BLOCKED_SUFFIXES = ['.localhost', '.local', '.internal', '.home.arpa', '.lan', '.corp'];

export class TargetValidationError extends Error {
  constructor(code, status, message) {
    super(message);
    this.name = 'TargetValidationError';
    this.code = code;
    this.status = status;
  }
}

export function ipv4ToInt(ip) {
  const parts = ip.split('.').map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return null;
  }
  return (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
}

export function isPrivateOrReservedIpv4(ip) {
  const val = ipv4ToInt(ip);
  if (val === null) return true;
  const inCidr = (baseIp, bits) => {
    const base = ipv4ToInt(baseIp);
    const mask = bits === 0 ? 0 : ((0xffffffff << (32 - bits)) >>> 0);
    return ((val & mask) >>> 0) === ((base & mask) >>> 0);
  };
  return (
    inCidr('0.0.0.0', 8) ||
    inCidr('10.0.0.0', 8) ||
    inCidr('100.64.0.0', 10) ||
    inCidr('127.0.0.0', 8) ||
    inCidr('169.254.0.0', 16) ||
    inCidr('172.16.0.0', 12) ||
    inCidr('192.0.0.0', 24) ||
    inCidr('192.0.2.0', 24) ||
    inCidr('192.168.0.0', 16) ||
    inCidr('198.18.0.0', 15) ||
    inCidr('198.51.100.0', 24) ||
    inCidr('203.0.113.0', 24) ||
    inCidr('224.0.0.0', 4) ||
    inCidr('240.0.0.0', 4)
  );
}

export function isPrivateOrReservedIpv6(rawIp) {
  const ip = rawIp.toLowerCase().split('%')[0];
  if (ip === '::' || ip === '::1' || ip === '0:0:0:0:0:0:0:1' || ip === '0:0:0:0:0:0:0:0') {
    return true;
  }
  if (ip.startsWith('::ffff:')) {
    const tail = ip.slice('::ffff:'.length);
    if (net.isIPv4(tail)) {
      return isPrivateOrReservedIpv4(tail);
    }
    const hexMatch = tail.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexMatch) {
      const hi = parseInt(hexMatch[1], 16);
      const lo = parseInt(hexMatch[2], 16);
      const v4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
      return isPrivateOrReservedIpv4(v4);
    }
    return true;
  }
  if (
    ip.startsWith('fc') ||
    ip.startsWith('fd') ||
    ip.startsWith('fe8') ||
    ip.startsWith('fe9') ||
    ip.startsWith('fea') ||
    ip.startsWith('feb') ||
    ip.startsWith('ff') ||
    ip.startsWith('2001:db8:') ||
    ip.startsWith('100::')
  ) {
    return true;
  }
  return false;
}

export function isBlockedIp(ip) {
  const family = net.isIP(ip);
  if (family === 4) return isPrivateOrReservedIpv4(ip);
  if (family === 6) return isPrivateOrReservedIpv6(ip);
  return true;
}

export function normalizeAndValidateTargetUrl(rawInput) {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    throw new TargetValidationError('INVALID_TARGET', 400, 'Please enter a valid public domain or URL.');
  }
  let candidate = rawInput.trim();
  if (candidate.length > 1024) {
    throw new TargetValidationError('INVALID_TARGET', 400, 'Target URL exceeds maximum allowed length.');
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    const scheme = candidate.split('://')[0].toLowerCase();
    if (scheme !== 'http' && scheme !== 'https') {
      throw new TargetValidationError(
        'SSRF_BLOCKED',
        403,
        `Protocol "${scheme}://" is not permitted. Only HTTP and HTTPS public domains are allowed.`
      );
    }
  } else if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate) && !/^[a-zA-Z0-9.-]+:(80|443)(\/|$)/.test(candidate)) {
    throw new TargetValidationError('SSRF_BLOCKED', 403, 'Non-HTTP URI schemes and custom ports are blocked.');
  } else {
    candidate = `https://${candidate}`;
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new TargetValidationError('INVALID_TARGET', 400, 'Malformed domain or URL format.');
  }

  if (parsed.username || parsed.password) {
    throw new TargetValidationError('SSRF_BLOCKED', 403, 'Embedded credentials in target URLs are blocked.');
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    throw new TargetValidationError('SSRF_BLOCKED', 403, `Custom port :${parsed.port} is blocked by SSRF policy.`);
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');
  if (!hostname) {
    throw new TargetValidationError('INVALID_TARGET', 400, 'Target hostname is missing.');
  }

  if (BLOCKED_HOSTNAMES.has(hostname) || BLOCKED_SUFFIXES.some((s) => hostname.endsWith(s))) {
    throw new TargetValidationError('SSRF_BLOCKED', 403, `Internal or reserved hostname "${hostname}" is blocked.`);
  }

  if (/^\d+$/.test(hostname) || /^0x[0-9a-f]+$/i.test(hostname)) {
    throw new TargetValidationError('SSRF_BLOCKED', 403, 'Numeric/hex obfuscated IP hostnames are blocked.');
  }

  if (net.isIP(hostname)) {
    if (isBlockedIp(hostname)) {
      throw new TargetValidationError('SSRF_BLOCKED', 403, `Private, loopback, or metadata IP "${hostname}" is blocked.`);
    }
  } else {
    if (!hostname.includes('.') || !/^[a-z0-9.-]+$/.test(hostname) || hostname.split('.').pop().length < 2) {
      throw new TargetValidationError('INVALID_TARGET', 400, `"${hostname}" is not a valid public domain name.`);
    }
  }

  parsed.hash = '';
  return {
    url: parsed.toString(),
    origin: parsed.origin,
    hostname,
    protocol: parsed.protocol
  };
}

export async function resolveAndVerifyPublicAddresses(hostname) {
  if (net.isIP(hostname)) {
    if (isBlockedIp(hostname)) {
      throw new TargetValidationError('SSRF_BLOCKED', 403, `IP address "${hostname}" is blocked by SSRF guard.`);
    }
    return [{ address: hostname, family: net.isIP(hostname) }];
  }

  let records;
  try {
    records = await dns.lookup(hostname, { all: true, verbatim: true });
  } catch (err) {
    throw new TargetValidationError(
      'DNS_RESOLUTION_FAILED',
      422,
      `Could not resolve DNS records for "${hostname}" (${err.code || 'ENOTFOUND'}).`
    );
  }

  if (!records || records.length === 0) {
    throw new TargetValidationError('DNS_RESOLUTION_FAILED', 422, `No public A/AAAA records found for "${hostname}".`);
  }

  for (const rec of records) {
    if (isBlockedIp(rec.address)) {
      throw new TargetValidationError(
        'SSRF_BLOCKED',
        403,
        `DNS resolution for "${hostname}" pointed to blocked internal IP "${rec.address}".`
      );
    }
  }

  return records;
}

export async function safeFetchText(rawUrl, options = {}) {
  const maxRedirects = options.maxRedirects ?? 4;
  const timeoutMs = options.timeoutMs ?? 4200;
  const maxBytes = options.maxBytes ?? 1_400_000;
  let currentUrl = rawUrl;
  const redirectChain = [];

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const validated = normalizeAndValidateTargetUrl(currentUrl);
    const resolved = await resolveAndVerifyPublicAddresses(validated.hostname);
    const pinned = resolved[0];
    const parsed = new URL(validated.url);
    const isHttps = parsed.protocol === 'https:';
    const transport = isHttps ? https : http;

    const response = await new Promise((resolve, reject) => {
      const startTime = Date.now();
      const req = transport.request(
        {
          protocol: parsed.protocol,
          hostname: validated.hostname,
          port: parsed.port || (isHttps ? 443 : 80),
          path: `${parsed.pathname}${parsed.search}`,
          method: options.method || 'GET',
          servername: validated.hostname,
          headers: {
            'User-Agent': 'CitePulse-AuditBot/1.0 (+https://citepulse.cloud.run; GEO-SEO-Security-Scanner)',
            Accept: options.accept || 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
            'Accept-Encoding': 'identity',
            ...(options.headers || {})
          },
          lookup: (_host, lookupOpts, cb) => {
            if (typeof lookupOpts === 'function') {
              lookupOpts(null, pinned.address, pinned.family);
            } else if (lookupOpts && lookupOpts.all) {
              cb(null, [{ address: pinned.address, family: pinned.family }]);
            } else {
              cb(null, pinned.address, pinned.family);
            }
          }
        },
        (res) => {
          const ttfbMs = Date.now() - startTime;
          const chunks = [];
          let totalBytes = 0;
          res.on('data', (chunk) => {
            totalBytes += chunk.length;
            if (totalBytes <= maxBytes) {
              chunks.push(chunk);
            } else {
              res.destroy();
            }
          });
          res.on('end', () => {
            resolve({
              statusCode: res.statusCode || 0,
              headers: res.headers || {},
              body: Buffer.concat(chunks).toString('utf8'),
              bytes: totalBytes,
              ttfbMs,
              totalMs: Date.now() - startTime,
              pinnedIp: pinned.address
            });
          });
          res.on('error', () => {
            resolve({
              statusCode: res.statusCode || 0,
              headers: res.headers || {},
              body: Buffer.concat(chunks).toString('utf8'),
              bytes: totalBytes,
              ttfbMs,
              totalMs: Date.now() - startTime,
              pinnedIp: pinned.address
            });
          });
        }
      );

      req.setTimeout(timeoutMs, () => {
        req.destroy(new Error('REQUEST_TIMEOUT'));
      });
      req.on('error', (err) => reject(err));
      req.end();
    });

    if ([301, 302, 303, 307, 308].includes(response.statusCode) && response.headers.location && hop < maxRedirects) {
      const nextUrl = new URL(response.headers.location, validated.url).toString();
      redirectChain.push({ from: validated.url, to: nextUrl, status: response.statusCode });
      currentUrl = nextUrl;
      continue;
    }

    return {
      ...response,
      finalUrl: validated.url,
      hostname: validated.hostname,
      redirectChain
    };
  }

  throw new TargetValidationError('TOO_MANY_REDIRECTS', 422, 'Target exceeded maximum safe redirect depth.');
}

export function createIpRateLimiter() {
  const buckets = new Map();
  return function rateLimitMiddleware(req, res, next) {
    const limit = Number(process.env.RATE_LIMIT_MAX_PER_MIN) || 35;
    const now = Date.now();
    const windowMs = 60_000;
    const ip =
      (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
      req.socket?.remoteAddress ||
      'unknown';

    const timestamps = (buckets.get(ip) || []).filter((ts) => now - ts < windowMs);
    if (timestamps.length >= limit) {
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Scan rate limit reached for this IP. Please wait 60 seconds before running more live audits.',
        retryAfterSeconds: 60
      });
    }
    timestamps.push(now);
    buckets.set(ip, timestamps);
    if (buckets.size > 2000) {
      const oldestKey = buckets.keys().next().value;
      buckets.delete(oldestKey);
    }
    return next();
  };
}
