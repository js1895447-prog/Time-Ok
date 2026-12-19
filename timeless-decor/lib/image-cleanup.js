import Banner from '@/models/Banner';
import Category from '@/models/Category';
import Product from '@/models/Product';
import Setting from '@/models/Setting';
import { deleteImages } from '@/lib/cloudinary';

export async function deleteUnreferencedImages(publicIds = []) {
  const ids = [...new Set(publicIds.filter(Boolean))];
  if (!ids.length) return;

  const [products, categories, banners, settings] = await Promise.all([
    Product.distinct('images.publicId', { 'images.publicId': { $in: ids } }),
    Category.distinct('image.publicId', { 'image.publicId': { $in: ids } }),
    Banner.distinct('image.publicId', { 'image.publicId': { $in: ids } }),
    Setting.findOne({ key: 'site' }).select('heroImage.publicId aboutImage.publicId').lean(),
  ]);
  const retained = new Set([
    ...products,
    ...categories,
    ...banners,
    settings?.heroImage?.publicId,
    settings?.aboutImage?.publicId,
  ].filter(Boolean));
  await deleteImages(ids.filter((id) => !retained.has(id)));
}
