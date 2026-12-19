import mongoose from 'mongoose';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import StockMovement from '@/models/StockMovement';
import AdminActivity from '@/models/AdminActivity';
import { plain } from '@/lib/data';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const stockSchema = z.object({
  productId: z.string().refine(isObjectId, 'Invalid product'),
  quantity: z.coerce.number().int().min(0).max(1000000),
  reason: z.string().trim().min(3).max(240),
});

export async function GET(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
    const view = request.nextUrl.searchParams.get('view') || 'overview';
    if (view === 'history') {
      const history = await StockMovement.find()
        .sort({ createdAt: -1 })
        .limit(250)
        .populate('product', 'name modelNumber')
        .populate('recordedBy', 'name email')
        .lean();
      return json({ history: plain(history) });
    }

    const filter = {
      $or: [{ status: 'active' }, { status: { $exists: false } }],
    };
    if (view === 'low') {
      filter.$expr = { $and: [
        { $gt: ['$stock', 0] },
        { $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 5] }] },
      ] };
    } else if (view === 'out') {
      filter.stock = { $lte: 0 };
    }
    const [products, totals] = await Promise.all([
      Product.find(filter).sort({ stock: 1, name: 1 }).limit(500).select('name modelNumber stock lowStockThreshold available price cost status').lean(),
      Product.aggregate([
        { $match: { $or: [{ status: 'active' }, { status: { $exists: false } }] } },
        { $group: {
          _id: null,
          totalUnits: { $sum: { $ifNull: ['$stock', 0] } },
          activeProducts: { $sum: 1 },
          outOfStock: { $sum: { $cond: [{ $lte: [{ $ifNull: ['$stock', 0] }, 0] }, 1, 0] } },
          lowStock: { $sum: { $cond: [
            { $and: [
              { $gt: [{ $ifNull: ['$stock', 0] }, 0] },
              { $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 5] }] },
            ] }, 1, 0,
          ] } },
        } },
      ]),
    ]);
    return json({ products: plain(products), totals: totals[0] || { totalUnits: 0, activeProducts: 0, outOfStock: 0, lowStock: 0 } });
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(request) {
  let session;
  try {
    const { error, admin } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const data = stockSchema.parse(await readJson(request));
    await connectDB();
    session = await mongoose.startSession();
    let updated;
    await session.withTransaction(async () => {
      const product = await Product.findById(data.productId).session(session);
      if (!product) throw Object.assign(new Error('Product not found.'), { name: 'BadRequest' });
      const before = product.stock || 0;
      const result = await Product.findOneAndUpdate(
        { _id: product._id, stock: { $in: [before, null] } },
        { $set: { stock: data.quantity } },
        { new: true, session }
      );
      if (!result) throw Object.assign(new Error('Stock changed concurrently. Refresh and try again.'), { name: 'Conflict' });
      const change = data.quantity - before;
      if (change !== 0) {
        await StockMovement.create([{
          product: product._id,
          change,
          quantityBefore: before,
          quantityAfter: data.quantity,
          reason: data.reason,
          type: change > 0 ? 'addition' : 'adjustment',
          recordedBy: admin.sub,
        }], { session });
        await AdminActivity.create([{
          admin: admin.sub,
          action: 'Adjusted product stock',
          targetType: 'Product',
          targetId: String(product._id),
          details: `${product.name}: ${before} → ${data.quantity}`,
        }], { session });
      }
      updated = result;
    });
    return json({ product: plain(updated) });
  } catch (err) {
    return handleError(err);
  } finally {
    await session?.endSession();
  }
}
