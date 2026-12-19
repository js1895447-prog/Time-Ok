import { connectDB } from '@/lib/db';
import Enquiry from '@/models/Enquiry';
import Product from '@/models/Product';
import { plain } from '@/lib/data';
import { getIp, handleError, json, readJson, requireAdmin } from '@/lib/api';
import { enquirySchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Public: customer submits the contact / enquiry form
export async function POST(request) {
  try {
    const body = await readJson(request);

    // Honeypot field: real visitors never see or fill it. Pretend success for bots.
    if (body?.website) return json({ ok: true }, 201);

    const limit = rateLimit(`enquiry:${getIp(request)}`, { limit: 5, windowMs: 60 * 60 * 1000 });
    if (!limit.ok) return json({ error: 'You have sent several enquiries recently. Please try again later.' }, 429);

    const data = enquirySchema.parse(body);
    await connectDB();

    let productName = data.productName || '';
    if (data.productId) {
      const product = await Product.findById(data.productId).select('name').lean();
      if (product) productName = product.name;
    }

    await Enquiry.create({
      name: data.name,
      email: data.email,
      phone: data.phone || '',
      message: data.message,
      product: data.productId || null,
      productName,
    });
    return json({ ok: true }, 201);
  } catch (err) {
    return handleError(err);
  }
}

// Admin: list enquiries
export async function GET(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();

    const status = request.nextUrl.searchParams.get('status');
    const filter = ['new', 'read', 'replied', 'contacted', 'interested', 'completed', 'rejected', 'closed'].includes(status) ? { status } : {};
    const [enquiries, counts] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).limit(200).lean(),
      Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);
    return json({
      enquiries: plain(enquiries),
      counts: Object.fromEntries(counts.map((c) => [c._id, c.count])),
    });
  } catch (err) {
    return handleError(err);
  }
}
