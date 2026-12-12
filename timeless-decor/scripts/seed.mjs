/**
 * Seeds the database with:
 *   - the admin account (from ADMIN_EMAIL / ADMIN_PASSWORD in .env.local)
 *   - the six starter categories
 *   - default site settings (only if none exist yet)
 *   - OPTIONAL demo products, with:  npm run seed:demo
 *
 * Safe to run more than once: existing records are never duplicated or overwritten
 * (except the admin password, which is reset to ADMIN_PASSWORD when you pass --reset-admin).
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Setting from '../models/Setting.js';

dotenv.config({ path: '.env.local' });
dotenv.config(); // falls back to .env

const args = new Set(process.argv.slice(2));
const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const CATEGORIES = [
  { name: 'Modern Wall Clocks', group: 'clocks', description: 'Clean lines and quiet movements for contemporary homes.' },
  { name: 'Luxury Wall Clocks', group: 'clocks', description: 'Statement timepieces with premium finishes.' },
  { name: 'Wooden Wall Clocks', group: 'clocks', description: 'Warm, natural wood clocks with timeless character.' },
  { name: 'Designer Wall Clocks', group: 'clocks', description: 'Distinctive, artistic clocks that start conversations.' },
  { name: 'Wall Art & Decor', group: 'decor', description: 'Wall art and hangings that give a room its personality.' },
  { name: 'Decorative Pieces', group: 'decor', description: 'Finishing touches for shelves, consoles and corners.' },
];

const DEMO_PRODUCTS = [
  {
    name: 'Halo Minimalist Wall Clock',
    category: 'Modern Wall Clocks',
    price: 2499,
    featured: true,
    shortDescription: 'A slim matte-black frame with a silent sweep movement.',
    description:
      'A clean, modern wall clock with a slim metal frame and easy-to-read dial. The silent sweep movement means no ticking, so it suits bedrooms and living rooms alike.',
    colors: ['Matte Black', 'Warm White'],
    sizes: ['12 inch', '16 inch'],
    specifications: [
      { label: 'Material', value: 'Powder-coated metal' },
      { label: 'Movement', value: 'Silent quartz sweep' },
      { label: 'Power', value: '1 x AA battery (not included)' },
    ],
  },
  {
    name: 'Regent Gold Roman Wall Clock',
    category: 'Luxury Wall Clocks',
    price: 5999,
    featured: true,
    shortDescription: 'Oversized gold-finish clock with Roman numerals.',
    description:
      'An oversized statement clock with a brushed gold finish and classic Roman numerals. Designed to anchor a large wall above a sofa or dining table.',
    colors: ['Antique Gold'],
    sizes: ['24 inch', '30 inch'],
    specifications: [
      { label: 'Material', value: 'Metal with brushed gold finish' },
      { label: 'Diameter', value: '24 / 30 inch' },
    ],
  },
  {
    name: 'Walnut Grain Wooden Clock',
    category: 'Wooden Wall Clocks',
    price: 3299,
    featured: true,
    shortDescription: 'Solid wood with a natural walnut grain.',
    description: 'Crafted from seasoned wood with a hand-finished walnut grain. Each piece has its own natural pattern, so no two are identical.',
    colors: ['Walnut', 'Natural Oak'],
    sizes: ['14 inch'],
    specifications: [
      { label: 'Material', value: 'Seasoned wood' },
      { label: 'Finish', value: 'Hand-finished lacquer' },
    ],
  },
  {
    name: 'Eclipse Designer Wall Clock',
    category: 'Designer Wall Clocks',
    price: 4199,
    featured: false,
    shortDescription: 'An artistic layered design that plays with shadow.',
    description: 'A sculptural clock with layered discs that cast soft shadows through the day. A conversation piece for modern interiors.',
    colors: ['Black & Gold', 'White & Bronze'],
    sizes: [],
    specifications: [{ label: 'Material', value: 'Layered metal and acrylic' }],
  },
  {
    name: 'Abstract Brass Wall Sculpture',
    category: 'Wall Art & Decor',
    price: 3799,
    featured: true,
    shortDescription: 'Hand-finished brass lines on a textured backdrop.',
    description: 'A striking abstract wall piece in hand-finished brass. Lightweight and ready to hang with the included fittings.',
    colors: [],
    sizes: ['24 x 36 inch'],
    specifications: [
      { label: 'Material', value: 'Brass-finish metal' },
      { label: 'Mounting', value: 'Hanging fittings included' },
    ],
  },
  {
    name: 'Ceramic Table Vase Set',
    category: 'Decorative Pieces',
    price: 1899,
    featured: false,
    shortDescription: 'Set of three vases in soft neutral glazes.',
    description: 'Three vases in graduated heights with a soft matte glaze. Beautiful with dried stems or on their own.',
    colors: ['Cream', 'Sand'],
    sizes: [],
    specifications: [
      { label: 'Material', value: 'Glazed ceramic' },
      { label: 'Pieces', value: '3' },
    ],
  },
];

async function main() {
  if (!MONGODB_URI) throw new Error('MONGODB_URI is missing. Add it to .env.local first.');
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('Connected to MongoDB');

  // --- admin ---
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env.local');
  if (ADMIN_PASSWORD.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters.');
  const email = ADMIN_EMAIL.toLowerCase().trim();
  const existingAdmin = await Admin.findOne({ email });
  if (!existingAdmin) {
    await Admin.create({ name: ADMIN_NAME || 'Owner', email, passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) });
    console.log(`+ Admin created: ${email}`);
  } else if (args.has('--reset-admin')) {
    existingAdmin.passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await existingAdmin.save();
    console.log(`~ Admin password reset: ${email}`);
  } else {
    console.log(`= Admin already exists: ${email} (use --reset-admin to reset the password)`);
  }

  // --- categories ---
  const bySlug = {};
  for (const [i, c] of CATEGORIES.entries()) {
    const slug = slugify(c.name);
    let doc = await Category.findOne({ slug });
    if (!doc) {
      doc = await Category.create({ ...c, slug, order: i + 1 });
      console.log(`+ Category: ${c.name}`);
    }
    bySlug[c.name] = doc;
  }

  // --- settings ---
  if (!(await Setting.exists({ key: 'site' }))) {
    await Setting.create({
      key: 'site',
      businessName: process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Timeless Decor',
      whatsappNumber: (process.env.WHATSAPP_NUMBER || '').replace(/\D/g, ''),
      currency: '₹',
    });
    console.log('+ Default settings created (edit them in Admin > Settings)');
  }

  // --- demo products (opt-in) ---
  if (args.has('--demo')) {
    for (const p of DEMO_PRODUCTS) {
      const slug = slugify(p.name);
      if (await Product.exists({ slug })) continue;
      await Product.create({ ...p, slug, category: bySlug[p.category]._id, images: [] });
      console.log(`+ Demo product: ${p.name}`);
    }
    console.log('Demo products have no photos. Open Admin > Products to add images, or delete them.');
  }

  console.log('\nDone. Sign in at /admin/login');
}

main()
  .catch((err) => {
    console.error('\nSeed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
