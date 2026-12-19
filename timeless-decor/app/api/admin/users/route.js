import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Admin from '@/models/Admin';
import { plain } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const createSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(12).max(100),
  role: z.enum(['owner', 'manager', 'staff']),
});

export async function GET() {
  try {
    const { error } = await requireAdmin({ roles: ['owner'] });
    if (error) return error;
    await connectDB();
    const users = await Admin.find().select('name email role isActive createdAt').sort({ createdAt: 1 }).lean();
    return json({ users: plain(users) });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request) {
  try {
    const { error } = await requireAdmin({ roles: ['owner'] });
    if (error) return error;
    const data = createSchema.parse(await readJson(request));
    await connectDB();
    const admin = await Admin.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(data.password, 12),
      role: data.role,
    });
    return json({ user: plain(admin.toObject({ transform: (_, ret) => { delete ret.passwordHash; return ret; } })) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
