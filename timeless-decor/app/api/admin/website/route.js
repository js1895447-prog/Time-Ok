import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import Setting from '@/models/Setting';
import Faq from '@/models/Faq';
import Banner from '@/models/Banner';
import { plain } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const contentSchema = z.object({
  heroHeading: z.string().trim().max(160).optional(),
  heroDescription: z.string().trim().max(500).optional(),
  tagline: z.string().trim().max(160).optional(),
  aboutText: z.string().trim().max(2000).optional(),
  footerText: z.string().trim().max(500).optional(),
  promotionalText: z.string().trim().max(300).optional(),
  homepageSections: z.array(z.enum(['categories', 'featured', 'bestsellers', 'trending', 'newArrivals', 'mostViewed', 'reviews', 'experience', 'whyChooseUs', 'contact', 'banners', 'faqs'])).max(12).optional(),
}).refine((value) => Object.keys(value).length > 0, 'Provide at least one field');

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
    const [settings, banners, faqs] = await Promise.all([
      Setting.findOne({ key: 'site' }).select('businessName tagline heroHeading heroDescription aboutText footerText promotionalText homepageSections heroImage aboutImage phone email address whatsappNumber').lean(),
      Banner.find().sort({ order: 1, createdAt: -1 }).lean(),
      Faq.find().sort({ order: 1, createdAt: 1 }).lean(),
    ]);
    return json({ settings: plain(settings || {}), banners: plain(banners), faqs: plain(faqs) });
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(request) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const data = contentSchema.parse(await readJson(request));
    await connectDB();
    const settings = await Setting.findOneAndUpdate(
      { key: 'site' },
      { $set: { ...data, key: 'site' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();
    revalidatePath('/', 'layout');
    return json({ settings: plain(settings) });
  } catch (err) {
    return handleError(err);
  }
}
