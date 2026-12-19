import { connectDB } from '@/lib/db';
import Review from '@/models/Review';
import { plain } from '@/lib/data';
import { handleError, json, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
    const reviews = await Review.find().sort({ createdAt: -1 }).populate('product', 'name slug').lean();
    return json({ reviews: plain(reviews) });
  } catch (err) {
    return handleError(err);
  }
}
