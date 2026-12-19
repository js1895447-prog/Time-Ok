import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Sale from '@/models/Sale';
import Expense from '@/models/Expense';
import { handleError, json, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const yearSchema = z.coerce.number().int().min(2000).max(2100);

export async function GET(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    const year = yearSchema.parse(request.nextUrl.searchParams.get('year') || new Date().getFullYear());
    await connectDB();
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));
    const [sales, expenses] = await Promise.all([
      Sale.aggregate([
        { $match: { soldAt: { $gte: start, $lt: end }, paymentStatus: 'paid' } },
        { $group: {
          _id: { $month: '$soldAt' },
          revenue: { $sum: { $multiply: ['$unitPrice', '$quantity'] } },
          productCost: { $sum: { $multiply: ['$unitCost', '$quantity'] } },
          count: { $sum: 1 },
        } },
        { $sort: { _id: 1 } },
      ]),
      Expense.aggregate([
        { $match: { spentAt: { $gte: start, $lt: end } } },
        { $group: { _id: { $month: '$spentAt' }, amount: { $sum: '$amount' } } },
      ]),
    ]);
    const months = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const sale = sales.find((item) => item._id === month);
      const expense = expenses.find((item) => item._id === month);
      const revenue = sale?.revenue || 0;
      const productCost = sale?.productCost || 0;
      const businessExpenses = expense?.amount || 0;
      return {
        month,
        revenue,
        productCost,
        grossProfit: revenue - productCost,
        expenses: businessExpenses,
        netProfit: revenue - productCost - businessExpenses,
        saleCount: sale?.count || 0,
      };
    });
    return json({
      year,
      months,
      totals: months.reduce((all, item) => ({
        revenue: all.revenue + item.revenue,
        productCost: all.productCost + item.productCost,
        grossProfit: all.grossProfit + item.grossProfit,
        expenses: all.expenses + item.expenses,
        netProfit: all.netProfit + item.netProfit,
        saleCount: all.saleCount + item.saleCount,
      }), { revenue: 0, productCost: 0, grossProfit: 0, expenses: 0, netProfit: 0, saleCount: 0 }),
      note: 'Revenue and costs include paid recorded sales only. Enquiries are not treated as sales.',
    });
  } catch (err) {
    return handleError(err);
  }
}
