import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import Admin from '@/models/Admin';

export const AUTH_COOKIE = 'admin_token';
const TOKEN_TTL = 60 * 60 * 24 * 7;

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET must contain at least 32 characters. Configure a unique random secret.');
  }
  return new TextEncoder().encode(secret);
}

export async function signToken(payload) {
  return new SignJWT({ ...payload, session: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL}s`)
    .sign(secretKey());
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.session === true ? payload : null;
  } catch {
    return null;
  }
}

/** Returns the logged-in admin's token payload, or null. Works in route handlers and server components. */
export async function getAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload?.sub) return null;
  await connectDB();
  const account = await Admin.findById(payload.sub).select('name email role isActive').lean();
  if (!account || account.isActive === false) return null;
  return {
    ...payload,
    sub: String(account._id),
    name: account.name,
    email: account.email,
    role: account.role || 'owner',
  };
}

export function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(maxAge === undefined ? {} : { maxAge }),
  };
}
