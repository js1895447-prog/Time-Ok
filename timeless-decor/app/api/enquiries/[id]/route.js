import { connectDB } from '@/lib/db';
import Enquiry from '@/models/Enquiry';
import AdminActivity from '@/models/AdminActivity';
import { plain } from '@/lib/data';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';
import { enquiryStatusSchema } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  try {
    const { error, admin } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Enquiry not found.' }, 404);

    const update = enquiryStatusSchema.parse(await readJson(request));
    await connectDB();
    const enquiry = await Enquiry.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!enquiry) return json({ error: 'Enquiry not found.' }, 404);
    await AdminActivity.create({
      admin: admin.sub,
      action: 'Updated a customer enquiry',
      targetType: 'Enquiry',
      targetId: String(enquiry._id),
      details: update.status || 'Updated notes or follow-up',
    });
    return json({ enquiry: plain(enquiry) });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Enquiry not found.' }, 404);

    await connectDB();
    const res = await Enquiry.findByIdAndDelete(id);
    if (!res) return json({ error: 'Enquiry not found.' }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
