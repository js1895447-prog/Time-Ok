import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import { handleError, isObjectId, json } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(_request, { params }) {
  try {
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Product not found.' }, 404);
    await connectDB();
    await Product.updateOne({ _id: id }, { $inc: { views: 1 } });
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
