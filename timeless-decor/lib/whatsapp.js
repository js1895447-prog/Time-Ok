import { formatPrice, SITE_URL } from '@/lib/format';

export const cleanNumber = (n) => String(n || '').replace(/\D/g, '');

export function whatsappLink(number, message = '') {
  const digits = cleanNumber(number);
  if (!digits) return null;
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

/** Builds the pre-filled WhatsApp text for a product (name, category, price, chosen options and link). */
export function buildProductMessage({ product, businessName, currency, color, size }) {
  const lines = [`Hello ${businessName || ''}, I would like to enquire about this product:`.replace('  ', ' '), ''];
  lines.push(`*${product.name}*`);
  if (product.category?.name) lines.push(`Category: ${product.category.name}`);
  const price = formatPrice(product.price, currency);
  if (price) lines.push(`Price: ${price}`);
  if (color) lines.push(`Colour: ${color}`);
  if (size) lines.push(`Size: ${size}`);
  if (SITE_URL) lines.push('', `${SITE_URL}/products/${product.slug}`);
  lines.push('', 'Please share availability and more details. Thank you!');
  return lines.join('\n');
}

/**
 * Where an "Enquire" button should go: WhatsApp when a number is configured,
 * otherwise the contact form pre-filled with the product name (so the button never dead-ends).
 */
export function enquiryHref({ product, number, businessName, currency, color, size }) {
  const wa = whatsappLink(number, buildProductMessage({ product, businessName, currency, color, size }));
  if (wa) return { href: wa, external: true };
  return { href: `/contact?product=${encodeURIComponent(product.name)}&pid=${product._id}`, external: false };
}
