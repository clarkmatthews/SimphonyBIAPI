// Edge-compatible (Web Crypto) signed session cookie helpers.
export const SESSION_COOKIE = 'bi_session';
const MAX_AGE_SEC = 60 * 60 * 12;

const enc = new TextEncoder();

function toHex(buf: ArrayBuffer) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function authConfig() {
  const user = process.env.APP_LOGIN_USER || 'admin';
  const password = process.env.APP_LOGIN_PASSWORD || '';
  const secret = process.env.SESSION_SECRET || '';
  return { user, password, secret, configured: Boolean(password && secret.length >= 16) };
}

export async function createSessionToken(secret: string) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SEC;
  const sig = await hmac(secret, String(exp));
  return `${exp}.${sig}`;
}

export async function verifySessionToken(secret: string, token: string | undefined) {
  if (!token) return false;
  const [expStr, sig] = token.split('.');
  const exp = Number(expStr);
  if (!exp || !sig || exp < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(sig, await hmac(secret, expStr));
}

export const SESSION_MAX_AGE_SEC = MAX_AGE_SEC;
