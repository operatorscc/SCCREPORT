import crypto from 'node:crypto';

/**
 * Verifies the incoming request's API key against PALADIN_API_KEY
 * using constant-time comparison. Supports `x-api-key` or `Authorization: Bearer <key>`.
 */
export function verifyApiKey(request: Request): { valid: boolean; reason?: string } {
  const expectedKey = process.env.PALADIN_API_KEY;
  if (!expectedKey) {
    return { valid: false, reason: 'Server API key not configured' };
  }

  const headerKey = request.headers.get('x-api-key');
  const authHeader = request.headers.get('authorization');
  const bearerKey =
    authHeader && authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.slice(7).trim()
      : null;

  const providedKey = headerKey?.trim() || bearerKey;
  if (!providedKey) {
    return { valid: false, reason: 'Missing API key' };
  }

  const expectedBuf = Buffer.from(expectedKey, 'utf8');
  const providedBuf = Buffer.from(providedKey, 'utf8');

  if (expectedBuf.length !== providedBuf.length) {
    return { valid: false, reason: 'Invalid API key' };
  }

  const isMatch = crypto.timingSafeEqual(expectedBuf, providedBuf);
  return isMatch ? { valid: true } : { valid: false, reason: 'Invalid API key' };
}
