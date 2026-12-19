import { connectDB } from '@/lib/db';
import Enquiry from '@/models/Enquiry';
import { plain } from '@/lib/data';
import { handleError, json, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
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
