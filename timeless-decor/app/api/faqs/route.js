import { connectDB } from '@/lib/db';
import Faq from '@/models/Faq';
import { plain } from '@/lib/data';
import { handleError, json } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const faqs = await Faq.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean();
    return json({ faqs: plain(faqs) });
  } catch (err) {
    return handleError(err);
  }
}
