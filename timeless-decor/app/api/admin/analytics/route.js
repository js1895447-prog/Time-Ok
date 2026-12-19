import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Enquiry from '@/models/Enquiry';
import Sale from '@/models/Sale';
import Category from '@/models/Category';
import { plain } from '@/lib/data';
import { handleError, json, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const dateSchema = z.string().date();

export async function GET(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
    const sp = request.nextUrl.searchParams;
    const view = sp.get('view') === 'enquiries' ? 'enquiries' : 'products';
    const from = sp.get('from') ? new Date(dateSchema.parse(sp.get('from'))) : new Date(new Date().getFullYear(), 0, 1);
    const to = sp.get('to') ? new Date(new Date(dateSchema.parse(sp.get('to'))).getTime() + 86400000) : new Date();

    if (view === 'products') {
      const [products, categories, enquiryCounts, saleCounts] = await Promise.all([
        Product.find().sort({ views: -1 }).limit(200).select('name slug views category status').populate('category', 'name').lean(),
        Product.aggregate([
          { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'category' } },
          { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
          { $group: { _id: '$category.name', products: { $sum: 1 }, views: { $sum: { $ifNull: ['$views', 0] } } } },
          { $sort: { views: -1 } },
        ]),
        Enquiry.aggregate([
          { $match: { createdAt: { $gte: from, $lt: to }, product: { $ne: null } } },
          { $group: { _id: '$product', enquiries: { $sum: 1 } } },
        ]),
        Sale.aggregate([
          { $match: { soldAt: { $gte: from, $lt: to } } },
          { $group: { _id: '$product', sales: { $sum: '$quantity' } } },
        ]),
      ]);
      const enquiryMap = new Map(enquiryCounts.map((item) => [String(item._id), item.enquiries]));
      const saleMap = new Map(saleCounts.map((item) => [String(item._id), item.sales]));
      return json({
        products: plain(products).map((product) => ({
          ...product,
          enquiries: enquiryMap.get(String(product._id)) || 0,
          sold: saleMap.get(String(product._id)) || 0,
        })),
        categories: plain(categories),
        from,
        to,
      });
    }

    const [counts, monthly, linkedSales] = await Promise.all([
      Enquiry.aggregate([
        { $match: { createdAt: { $gte: from, $lt: to } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Enquiry.aggregate([
        { $match: { createdAt: { $gte: from, $lt: to } } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Sale.countDocuments({ soldAt: { $gte: from, $lt: to }, enquiry: { $ne: null } }),
    ]);
    const statusCounts = Object.fromEntries(counts.map(({ _id, count }) => [_id, count]));
    const total = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
    return json({
      counts: statusCounts,
      total,
      monthly: plain(monthly),
      linkedSales,
      conversionRate: total ? Number((linkedSales / total * 100).toFixed(1)) : 0,
      from,
      to,
    });
  } catch (err) {
    return handleError(err);
  }
}
