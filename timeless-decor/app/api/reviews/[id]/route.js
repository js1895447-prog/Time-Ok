import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import Review from '@/models/Review';
import { plain } from '@/lib/data';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    await connectDB();
    const reviews = await Review.find().sort({ createdAt: -1 }).populate('product', 'name slug').lean();
    return json({ reviews: plain(reviews) });
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(request, { params }) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Review not found.' }, 404);
    const body = await readJson(request);
    if (!['pending', 'approved', 'rejected'].includes(body.status)) {
      return json({ error: 'Invalid review status.' }, 400);
    }
    await connectDB();
    const review = await Review.findByIdAndUpdate(id, { status: body.status }, { new: true });
    if (!review) return json({ error: 'Review not found.' }, 404);
    return json({ review: plain(review) });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Review not found.' }, 404);
    await connectDB();
    await Review.findByIdAndDelete(id);
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
