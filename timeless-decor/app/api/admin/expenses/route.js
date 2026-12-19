import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Expense from '@/models/Expense';
import AdminActivity from '@/models/AdminActivity';
import { plain } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const expenseSchema = z.object({
  category: z.string().trim().min(2).max(80),
  amount: z.coerce.number().positive().max(100000000),
  description: z.string().trim().min(3).max(500),
  spentAt: z.string().datetime(),
});

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
    const expenses = await Expense.find().sort({ spentAt: -1 }).limit(300).populate('recordedBy', 'name').lean();
    return json({ expenses: plain(expenses) });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request) {
  try {
    const { error, admin } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const data = expenseSchema.parse(await readJson(request));
    await connectDB();
    const expense = await Expense.create({ ...data, spentAt: new Date(data.spentAt), recordedBy: admin.sub });
    await AdminActivity.create({
      admin: admin.sub,
      action: 'Recorded an expense',
      targetType: 'Expense',
      targetId: String(expense._id),
      details: data.category,
    });
    return json({ expense: plain(expense) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
