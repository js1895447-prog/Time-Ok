import mongoose from 'mongoose';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Sale from '@/models/Sale';
import Product from '@/models/Product';
import Enquiry from '@/models/Enquiry';
import StockMovement from '@/models/StockMovement';
import AdminActivity from '@/models/AdminActivity';
import { plain } from '@/lib/data';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const saleSchema = z.object({
  productId: z.string().refine(isObjectId),
  enquiryId: z.string().refine(isObjectId).optional().or(z.literal('')),
  customerName: z.string().trim().max(100).default(''),
  customerEmail: z.string().trim().email().max(120).optional().or(z.literal('')),
  quantity: z.coerce.number().int().min(1).max(100000),
  unitPrice: z.coerce.number().min(0).max(100000000),
  unitCost: z.coerce.number().min(0).max(100000000),
  paymentStatus: z.enum(['paid', 'pending']),
  soldAt: z.string().datetime(),
});

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
    const sales = await Sale.find().sort({ soldAt: -1 }).limit(300)
      .populate('product', 'name modelNumber')
      .populate('recordedBy', 'name')
      .lean();
    return json({ sales: plain(sales) });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request) {
  let session;
  try {
    const { error, admin } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const data = saleSchema.parse(await readJson(request));
    await connectDB();
    session = await mongoose.startSession();
    let created;
    await session.withTransaction(async () => {
      const product = await Product.findById(data.productId).session(session);
      if (!product) throw Object.assign(new Error('Product not found.'), { name: 'BadRequest' });
      const before = product.stock || 0;
      if (before < data.quantity) throw Object.assign(new Error('Insufficient stock. Update inventory before recording this sale.'), { name: 'Conflict' });
      if (data.enquiryId && !(await Enquiry.exists({ _id: data.enquiryId }).session(session))) {
        throw Object.assign(new Error('Enquiry not found.'), { name: 'BadRequest' });
      }

      const updated = await Product.findOneAndUpdate(
        { _id: product._id, stock: before },
        { $inc: { stock: -data.quantity } },
        { new: true, session }
      );
      if (!updated) throw Object.assign(new Error('Stock changed concurrently. Refresh and retry.'), { name: 'Conflict' });

      const [sale] = await Sale.create([{
        product: product._id,
        enquiry: data.enquiryId || null,
        customerName: data.customerName,
        customerEmail: data.customerEmail || '',
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        unitCost: data.unitCost,
        paymentStatus: data.paymentStatus,
        soldAt: new Date(data.soldAt),
        recordedBy: admin.sub,
      }], { session });
      await StockMovement.create([{
        product: product._id,
        change: -data.quantity,
        quantityBefore: before,
        quantityAfter: before - data.quantity,
        reason: `Sale ${String(sale._id)}`,
        type: 'sale',
        recordedBy: admin.sub,
      }], { session });
      await AdminActivity.create([{
        admin: admin.sub,
        action: 'Recorded a sale',
        targetType: 'Sale',
        targetId: String(sale._id),
        details: `${data.quantity} × ${product.name}`,
      }], { session });
      if (data.enquiryId) {
        await Enquiry.updateOne({ _id: data.enquiryId }, { $set: { status: 'completed' } }, { session });
      }
      created = sale;
    });
    return json({ sale: plain(created) }, 201);
  } catch (err) {
    return handleError(err);
  } finally {
    await session?.endSession();
  }
}
