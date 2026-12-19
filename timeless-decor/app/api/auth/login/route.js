import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import Admin from '@/models/Admin';
import { AUTH_COOKIE, cookieOptions, signToken } from '@/lib/auth';
import { getIp, handleError, json, readJson } from '@/lib/api';
import { loginSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rateLimit';

export const runtime = 'nodejs';

// Compared against when the email is unknown, so response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

export async function POST(request) {
  try {
    const limit = rateLimit(`login:${getIp(request)}`, { limit: 8, windowMs: 15 * 60 * 1000 });
    if (!limit.ok) return json({ error: 'Too many attempts. Please wait a few minutes and try again.' }, 429);

    const { email, password } = loginSchema.parse(await readJson(request));
    await connectDB();

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    const valid = await bcrypt.compare(password, admin ? admin.passwordHash : DUMMY_HASH);
    if (!admin || admin.isActive === false || !valid) return json({ error: 'Incorrect email or password.' }, 401);

    const token = await signToken({ sub: String(admin._id), email: admin.email, name: admin.name, role: admin.role || 'owner' });
    const res = json({ ok: true, name: admin.name });
    res.cookies.set(AUTH_COOKIE, token, cookieOptions());
    return res;
  } catch (err) {
    return handleError(err);
  }
}
