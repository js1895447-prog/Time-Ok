import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { plain } from '@/lib/data';
import { handleError, json, readJson } from '@/lib/api';
import { rateLimit } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const requestSchema = z.object({
  message: z.string().trim().min(2).max(500),
});

export async function POST(request) {
  try {
    const { message } = requestSchema.parse(await readJson(request));
    const limit = rateLimit(`assistant:${request.headers.get('x-forwarded-for') || 'unknown'}`, { limit: 20, windowMs: 60 * 60 * 1000 });
    if (!limit.ok) return json({ error: 'Please wait a moment before asking again.' }, 429);

    await connectDB();
    const [products, categories] = await Promise.all([
      Product.find({ available: { $ne: false } })
        .populate('category', 'name slug')
        .sort({ bestseller: -1, featured: -1, views: -1 })
        .limit(40)
        .lean(),
      Category.find().sort({ order: 1, name: 1 }).lean(),
    ]);
    const catalogue = plain(products);

    const budgetMatches = message.match(/(?:under|below|budget|₹|rs\.?|inr)\s*(?:is\s*)?(\d[\d,]*)/i);
    const maxBudget = budgetMatches ? Number(budgetMatches[1].replace(/,/g, '')) : null;
    const lower = message.toLowerCase();
    const words = ['living room', 'bedroom', 'kitchen', 'office', 'wall', 'wood', 'gold', 'black', 'white', 'cream', 'clock', 'wall decor'];
    const matchedWords = words.filter((word) => lower.includes(word));

    let candidates = catalogue.filter((product) => maxBudget == null || product.price == null || product.price <= maxBudget);
    if (lower.includes('clock')) candidates = candidates.filter((product) => `${product.name} ${product.category?.name || ''}`.toLowerCase().includes('clock'));
    if (lower.includes('wall decor') || lower.includes('wall art')) {
      candidates = candidates.filter((product) => `${product.name} ${product.category?.name || ''}`.toLowerCase().includes('decor') || `${product.name} ${product.category?.name || ''}`.toLowerCase().includes('art'));
    }
    ['wood', 'gold', 'black', 'white', 'cream'].forEach((tone) => {
      if (lower.includes(tone)) {
        candidates = candidates.filter((product) =>
          `${product.name} ${product.description} ${(product.colors || []).join(' ')}`.toLower().includes(tone)
        );
      }
    });
    if (candidates.length === 0) candidates = catalogue;

    const recommendations = candidates.slice(0, 4).map((product) => ({
      id: product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      category: product.category?.name || '',
      image: product.images?.[0]?.url || null,
      reason: maxBudget != null
        ? `Listed at ${product.price == null ? 'a price on request' : `₹${product.price}`} and matched to your budget.`
        : 'Matched to the style or product type in your question.',
    }));

    const aiKey = process.env.OPENAI_API_KEY;
    if (aiKey) {
      try {
        const compactCatalogue = catalogue.slice(0, 20).map(({ name, modelNumber, shortDescription, description, price, category, specifications, slug }) => ({
          name, modelNumber, shortDescription, description, price, category: category?.name, specifications, slug,
        }));
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aiKey}` },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: 'You are Time OK Decor Assistant. Use only the supplied MongoDB catalogue. Never invent products, prices, stock, availability or facts. Be concise and recommend actual product slugs.',
              },
              { role: 'user', content: `${message}\n\nCatalogue JSON:\n${JSON.stringify(compactCatalogue)}` },
            ],
            temperature: 0.3,
            max_tokens: 500,
          }),
        });
        if (response.ok) {
          const data = await response.json();
          const answer = data.choices?.[0]?.message?.content;
          if (answer) return json({ answer, recommendations, source: 'ai', categories: plain(categories).map((c) => c.name) });
        }
      } catch (err) {
        console.error('[assistant] AI request failed; using catalogue fallback:', err.message);
      }
    }

    const styleText = matchedWords.length ? `I found options that match ${matchedWords.join(', ')}.` : 'I found popular options from the current catalogue.';
    const budgetText = maxBudget != null ? ` These are within or close to your ₹${maxBudget.toLocaleString('en-IN')} budget.` : '';
    return json({
      answer: `${styleText}${budgetText} Choose a product below to see details and enquiry options.`,
      recommendations,
      source: 'catalogue',
      categories: plain(categories).map((c) => c.name),
    });
  } catch (err) {
    return handleError(err);
  }
}
