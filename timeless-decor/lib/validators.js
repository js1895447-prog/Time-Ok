import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

const imageSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(
      (value) => value.startsWith('/uploads/') || /^https?:\/\//i.test(value),
      'Invalid image URL'
    ),
  publicId: z.string().optional(),
});

// "" / null / undefined -> null, otherwise a number
const nullableNumber = (label) =>
  z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number({ error: `${label} must be a number` }).min(0, `${label} cannot be negative`).max(100000000).nullable()
  );

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(120, 'Keep the name under 120 characters'),
  modelNumber: z.string().trim().max(60, 'Keep the model number under 60 characters').optional(),
  category: objectId,
  description: z.string().trim().min(10, 'Please add a description (at least 10 characters)').max(5000),
  shortDescription: z.string().trim().max(200, 'Keep the short description under 200 characters').optional(),
  price: nullableNumber('Price').optional(),
  cost: nullableNumber('Cost').optional(),
  stock: z.preprocess((v) => (v === '' || v == null ? 0 : Number(v)), z.number().int().min(0).max(1000000)).optional(),
  lowStockThreshold: z.preprocess((v) => (v === '' || v == null ? 5 : Number(v)), z.number().int().min(0).max(1000000)).optional(),
  status: z.enum(['active', 'draft', 'archived']).optional(),
  seoTitle: z.string().trim().max(120).optional(),
  seoDescription: z.string().trim().max(300).optional(),
  available: z.boolean().optional(),
  images: z.array(imageSchema).max(10, 'Maximum 10 images').optional(),
  specifications: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(200),
      })
    )
    .max(20)
    .optional(),
  colors: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  sizes: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  featured: z.boolean().optional(),
  bestseller: z.boolean().optional(),
  trending: z.boolean().optional(),
});

export const productUpdateSchema = productSchema.partial();

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(60),
  description: z.string().trim().max(300).optional(),
  group: z.enum(['clocks', 'decor'], { error: 'Choose Wall Clocks or Wall Decor' }),
  order: z.preprocess((v) => (v === '' || v == null ? 0 : Number(v)), z.number().int().min(0).max(9999)).optional(),
  image: imageSchema.nullable().optional(),
});

export const categoryUpdateSchema = categorySchema.partial();

export const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  phone: z
    .string()
    .trim()
    .regex(/^$|^[0-9+()\-\s]{7,20}$/, 'Please enter a valid phone number')
    .optional(),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(2000),
  productId: z.preprocess((v) => (v === '' || v == null ? undefined : v), objectId.optional()),
  productName: z.string().trim().max(150).optional(),
});

export const enquiryStatusSchema = z.object({
  status: z.enum(['new', 'read', 'replied', 'contacted', 'interested', 'completed', 'rejected', 'closed']).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
  followUpAt: z.preprocess(
    (value) => value === '' || value == null ? null : value,
    z.string().datetime().nullable().optional()
  ),
}).refine((value) => value.status !== undefined || value.adminNotes !== undefined || value.followUpAt !== undefined, 'Provide a status, note or follow-up date');

const optionalUrl = z.string().trim().url('Enter a full link starting with https://').or(z.literal(''));

export const settingsSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name is required').max(80),
  tagline: z.string().trim().max(160).optional(),
  heroHeading: z.string().trim().max(160).optional(),
  heroDescription: z.string().trim().max(500).optional(),
  footerText: z.string().trim().max(500).optional(),
  promotionalText: z.string().trim().max(300).optional(),
  whatsappNumber: z
    .string()
    .trim()
    .transform((s) => s.replace(/\D/g, ''))
    .refine((s) => s === '' || (s.length >= 8 && s.length <= 15), 'Use country code + number, digits only (e.g. 919876543210)'),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().email('Enter a valid email').or(z.literal('')).optional(),
  address: z.string().trim().max(300).optional(),
  currency: z.string().trim().max(4).optional(),
  foundedYear: z.preprocess(
    (v) => (v === '' || v == null ? undefined : Number(v)),
    z.number().int().min(1800).max(new Date().getFullYear()).optional()
  ),
  aboutText: z.string().trim().max(2000).optional(),
  heroImage: imageSchema.nullable().optional(),
  aboutImage: imageSchema.nullable().optional(),
  social: z
    .object({
      instagram: optionalUrl.optional(),
      facebook: optionalUrl.optional(),
      pinterest: optionalUrl.optional(),
      youtube: optionalUrl.optional(),
    })
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password').max(200),
});

export const passwordSchema = z.object({
  current: z.string().min(1, 'Enter your current password'),
  next: z.string().min(8, 'New password must be at least 8 characters').max(100),
});

export const reviewSchema = z.object({
  productId: objectId,
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, 'Please write at least 10 characters').max(2000),
});
