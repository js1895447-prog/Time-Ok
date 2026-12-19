import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import Setting from '@/models/Setting';
import { getSettings } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';
import { settingsSchema } from '@/lib/validators';
import { removedPublicIds } from '@/lib/cloudinary';
import { deleteUnreferencedImages } from '@/lib/image-cleanup';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return json({ settings: await getSettings() });
  } catch (err) {
    return handleError(err);
  }
}

export async function PUT(request) {
  try {
    const { error } = await requireAdmin({ roles: ['owner'] });
    if (error) return error;

    const data = settingsSchema.parse(await readJson(request));
    await connectDB();

    const before = await Setting.findOne({ key: 'site' }).lean();
    await Setting.findOneAndUpdate({ key: 'site' }, { $set: { ...data, foundedYear: data.foundedYear ?? null } }, { upsert: true, new: true, setDefaultsOnInsert: true });

    const oldImages = [before?.heroImage, before?.aboutImage].filter(Boolean);
    const newImages = [data.heroImage, data.aboutImage].filter(Boolean);
    await deleteUnreferencedImages(removedPublicIds(oldImages, newImages));

    revalidatePath('/', 'layout');
    return json({ settings: await getSettings() });
  } catch (err) {
    return handleError(err);
  }
}
