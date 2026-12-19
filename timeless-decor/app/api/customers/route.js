import { connectDB } from '@/lib/db';
import Enquiry from '@/models/Enquiry';
import { plain } from '@/lib/data';
import { handleError, json, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
    const email = request.nextUrl.searchParams.get('email')?.trim().toLowerCase();
    if (email) {
      const enquiries = await Enquiry.find({ email }).sort({ createdAt: -1 }).limit(200).lean();
      if (!enquiries.length) return json({ customer: null });
      return json({
        customer: {
          name: enquiries[0].name,
          email,
          phone: enquiries.find((item) => item.phone)?.phone || '',
          enquiries: plain(enquiries),
        },
      });
    }
    const customers = await Enquiry.aggregate([
      { $match: { email: { $ne: '' } } },
      {
        $group: {
          _id: '$email',
          name: { $last: '$name' },
          phone: { $last: '$phone' },
          enquiryCount: { $sum: 1 },
          lastEnquiryAt: { $max: '$createdAt' },
          statuses: { $push: '$status' },
        },
      },
      { $sort: { lastEnquiryAt: -1 } },
      { $limit: 500 },
    ]);
    return json({ customers: plain(customers) });
  } catch (err) {
    return handleError(err);
  }
}
