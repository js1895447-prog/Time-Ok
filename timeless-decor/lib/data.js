import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Setting from '@/models/Setting';

// Mongoose documents -> plain JSON (safe to pass to client components)
export const plain = (doc) => JSON.parse(JSON.stringify(doc));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const DEFAULT_SETTINGS = {
  businessName: process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Timeless Decor',
  tagline: 'Elegant wall clocks and home decor, crafted for beautiful living.',
  heroHeading: '',
  heroDescription: '',
  footerText: '',
  promotionalText: '',
  homepageSections: ['categories', 'featured', 'bestsellers', 'trending', 'newArrivals', 'mostViewed', 'reviews', 'experience', 'whyChooseUs', 'contact', 'banners', 'faqs'],
  whatsappNumber: process.env.WHATSAPP_NUMBER || '',
  phone: '',
  email: '',
  address: '',
  currency: '₹',
  foundedYear: null,
  aboutText:
    'We are a family-owned business that has spent years curating wall clocks and decorative pieces for homes that value character. Every product in our collection is chosen for its craftsmanship, durability and the quiet elegance it brings to a room.',
  heroImage: null,
  aboutImage: null,
  social: { instagram: '', facebook: '', pinterest: '', youtube: '' },
};

export async function getSettings() {
  try {
    await connectDB();
    const doc = await Setting.findOne({ key: 'site' }).lean();
    const saved = plain(doc || {});
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      social: { ...DEFAULT_SETTINGS.social, ...(saved.social || {}) },
    };
  } catch (err) {
    console.error('[settings] falling back to defaults:', err.message);
    return DEFAULT_SETTINGS;
  }
}

const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1, createdAt: -1 },
  'price-desc': { price: -1, createdAt: -1 },
  'name-asc': { name: 1 },
  popularity: { views: -1, createdAt: -1 },
};

export async function listProducts({
  q,
  category,
  group,
  sort = 'newest',
  page = 1,
  limit = 12,
  featured,
  bestseller,
  trending,
  minPrice,
  maxPrice,
  ids,
  includeInactive = false,
  status,
} = {}) {
  await connectDB();
  const filter = includeInactive ? {} : { $or: [{ status: 'active' }, { status: { $exists: false } }] };
  if (includeInactive && ['active', 'draft', 'archived'].includes(status)) filter.status = status;

  if (q && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim().slice(0, 80)), 'i');
    const categoryMatches = await Category.find({ name: rx }).distinct('_id');
    const search = {
      $or: [
        { name: rx },
        { modelNumber: rx },
        { description: rx },
        { shortDescription: rx },
        ...(categoryMatches.length ? [{ category: { $in: categoryMatches } }] : []),
      ],
    };
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, search];
      delete filter.$or;
    } else {
      Object.assign(filter, search);
    }
  }

  let categoryIds = null;
  if (category) {
    const c = await Category.findOne({ slug: category }).select('_id').lean();
    categoryIds = c ? [c._id] : [];
  } else if (group === 'clocks' || group === 'decor') {
    const cs = await Category.find({ group }).select('_id').lean();
    categoryIds = cs.map((c) => c._id);
  }
  if (categoryIds) filter.category = { $in: categoryIds };
  if (Array.isArray(ids) && ids.length) {
    const objectIds = ids.filter((id) => /^[a-f\d]{24}$/i.test(String(id))).map((id) => id);
    filter._id = { $in: objectIds };
  }
  if (featured) filter.featured = true;
  if (bestseller) filter.bestseller = true;
  if (trending) filter.trending = true;

  if (minPrice != null || maxPrice != null) {
    filter.price = {};
    if (minPrice != null) filter.price.$gte = minPrice;
    if (maxPrice != null) filter.price.$lte = maxPrice;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const perPage = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[sort] || SORTS.newest)
      .skip((pageNum - 1) * perPage)
      .limit(perPage)
      .populate('category', 'name slug group')
      .lean(),
    Product.countDocuments(filter),
  ]);

  return { products: plain(items), total, page: pageNum, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getProductBySlug(slug) {
  await connectDB();
  const doc = await Product.findOne({
    slug,
    $or: [{ status: 'active' }, { status: { $exists: false } }],
  }).populate('category', 'name slug group').lean();
  return doc ? plain(doc) : null;
}

export async function getProductById(id) {
  await connectDB();
  const doc = await Product.findById(id).populate('category', 'name slug group').lean();
  return doc ? plain(doc) : null;
}

export async function getRelatedProducts(product, limit = 4) {
  await connectDB();
  const categoryId = product.category?._id || product.category;
  const active = { $or: [{ status: 'active' }, { status: { $exists: false } }] };
  let related = await Product.find({ ...active, category: categoryId, _id: { $ne: product._id } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('category', 'name slug group')
    .lean();
  if (related.length < limit) {
    const have = [product._id, ...related.map((r) => r._id)];
    const more = await Product.find({ ...active, _id: { $nin: have } })
      .sort({ featured: -1, createdAt: -1 })
      .limit(limit - related.length)
      .populate('category', 'name slug group')
      .lean();
    related = related.concat(more);
  }
  return plain(related);
}

export async function getCategories({ withCounts = false } = {}) {
  await connectDB();
  const cats = await Category.find().sort({ order: 1, name: 1 }).lean();
  if (!withCounts) return plain(cats);
  const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  return plain(cats.map((c) => ({ ...c, productCount: map.get(String(c._id)) || 0 })));
}
