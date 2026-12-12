import { AUTH_COOKIE, cookieOptions } from '@/lib/auth';
import { json } from '@/lib/api';

export async function POST() {
  const res = json({ ok: true });
  res.cookies.set(AUTH_COOKIE, '', cookieOptions(0));
  return res;
}
