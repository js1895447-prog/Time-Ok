import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import Review from '@/models/Review';
import Enquiry from '@/models/Enquiry';
import Product from '@/models/Product';
import { plain } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';
import { reviewSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const sp = request.nextUrl.searchParams;
    const productId = sp.get('productId');
    if (!mongoose.isValidObjectId(productId)) return json({ reviews: [], average: 0, count: 0 });
    await connectDB();
    const reviews = await Review.find({ product: productId, status: 'approved' })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const aggregate = await Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId), status: 'approved' } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    return json({
      reviews: plain(reviews),
      average: aggregate[0]?.average ? Number(aggregate[0].average.toFixed(1)) : 0,
      count: aggregate[0]?.count || 0,
    });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request) {
  try {
    const body = await readJson(request);
    if (body?.website) return json({ ok: true, pending: true }, 201);
    const limit = rateLimit(`review:${request.headers.get('x-forwarded-for') || 'unknown'}`, { limit: 5, windowMs: 60 * 60 * 1000 });
    if (!limit.ok) return json({ error: 'Please try again later.' }, 429);

    const data = reviewSchema.parse(body);
    await connectDB();
    const product = await Product.findById(data.productId).select('_id').lean();
    if (!product) return json({ error: 'Product not found.' }, 404);

    const enquiry = await Enquiry.exists({
      product: data.productId,
      email: data.email.toLowerCase(),
      $or: [{ status: 'read' }, { status: 'replied' }],
    });

    await Review.create({
      product: data.productId,
      name: data.name,
      email: data.email.toLowerCase(),
      rating: data.rating,
      comment: data.comment,
      verified: Boolean(enquiry),
      status: 'pending',
    });
    return json({ ok: true, pending: true, verified: Boolean(enquiry) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
