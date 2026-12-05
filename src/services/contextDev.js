// Live web price comparison via Context.dev Answers API (when a product is not an exact match in data/products.json).
// Docs: POST https://api.context.dev/v1/web/answers  { task, mode, json_format, timeoutOpts }
// DEMO ONLY: EXPO_PUBLIC_* keys are bundled into the app. In production, call this from a backend.
import { compare } from '../utils/match';

const API_KEY = process.env.EXPO_PUBLIC_CONTEXT_DEV_API_KEY;
const ENDPOINT = 'https://api.context.dev/v1/web/answers';
const CLIENT_TIMEOUT_MS = 40000;

export const contextDevAvailable = () => !!API_KEY;

export class WebPriceError extends Error {
  constructor(message, kind) {
    super(message);
    this.kind = kind; // 'no_key' | 'network' | 'api' | 'no_data'
  }
}

const PRODUCT = { brand: '', name: '', price_usd: 0, size: 0, unit: '', retailer: '', url: '', image_url: '' };
const JSON_FORMAT = {
  scanned: { ...PRODUCT },
  alternatives: [{ ...PRODUCT, target_gender: '', why_equivalent: '' }],
};

function buildTask(s) {
  const forWomen = s.target_gender === 'women';
  const size = s.size_value ? ` ${s.size_value} ${s.size_unit || ''}` : '';
  const who = forWomen ? "men's or gender-neutral" : "cheaper men's, gender-neutral or store-brand";
  return (
    `Product: "${s.brand} ${s.product_name}"${size} (${(s.category && s.category !== 'other' ? s.category : 'consumer product').replace('_', ' ')}). ` +
    `1) Find its current US retail price (prefer target.com, then walmart.com, cvs.com, walgreens.com, amazon.com). ` +
    `2) Find 3 ${who} ALTERNATIVES of the same product type and purpose, ideally cheaper per ounce/count (always return 3 real products with prices, even if not cheaper). ` +
    `Each alternative MUST be a DIFFERENT product: never the same product in another size, pack, scent or listing. ` +
    `Prefer: the same brand's men's line, a men's/unisex product from another brand, or a store brand (up&up, Equate, CVS Health). ` +
    `For every product give brand, exact product name, listed price in USD (not the per-unit price), package size as a number, ` +
    `unit (one of: oz, fl oz, ml, g, count), retailer, product page URL, and a direct product image URL if available. ` +
    `For each alternative add one sentence why_equivalent (what is comparable, key differences). ` +
    `Use real listed prices only; if unknown, use null.`
  );
}

// Normalize units so the per-unit math in compare() is valid.
export function normalizeSize(size, unit) {
  const u = String(unit || '').toLowerCase().replace(/\./g, '').trim();
  const n = typeof size === 'number' ? size : parseFloat(size);
  if (!isFinite(n) || n <= 0) return null;
  if (['oz', 'fl oz', 'floz', 'ounce', 'ounces', 'fluid ounce', 'fluid ounces'].includes(u)) return { size: n, unit: 'oz' };
  if (['ml', 'milliliter', 'milliliters', 'millilitre'].includes(u)) return { size: n, unit: 'ml' };
  if (['g', 'gram', 'grams'].includes(u)) return { size: Math.round((n / 28.3495) * 100) / 100, unit: 'oz' };
  if (['count', 'ct', 'pack', 'pcs', 'piece', 'pieces', 'each', 'cartridges', 'razors'].includes(u)) return { size: n, unit: 'count' };
  return null;
}

const parsePrice = (v) => {
  const p = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/[^0-9.]/g, ''));
  return isFinite(p) && p > 0 ? Math.round(p * 100) / 100 : null;
};

function toProduct(raw, note, fallbackSize) {
  if (!raw || !raw.name) return null;
  const price = parsePrice(raw.price_usd);
  // Size missing → assume the scanned product's size (labeled), so we can still compare.
  let sz = normalizeSize(raw.size, raw.unit);
  let sizeAssumed = false;
  if (!sz && fallbackSize) {
    sz = fallbackSize;
    sizeAssumed = true;
  }
  if (!price || !sz) return null;
  const retailer = raw.retailer || '';
  return {
    brand: raw.brand || '',
    name: raw.name,
    price,
    size: sz.size,
    unit: sz.unit,
    retailer,
    url: raw.url || '',
    image: /^https?:\/\//.test(raw.image_url || '') ? raw.image_url : '',
    priceNote: (note || (retailer ? `web price · ${retailer}` : 'web price')) + (sizeAssumed ? ' · size not listed' : ''),
    why: raw.why_equivalent || '',
  };
}

const words = (s) => new Set(String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2));
// Same product (just another size/listing)? Same brand + very similar name.
function isSameProduct(a, b) {
  const ba = String(a.brand).toLowerCase().trim();
  const bb = String(b.brand).toLowerCase().trim();
  if (!ba || !bb || !(ba.includes(bb) || bb.includes(ba))) return false;
  const wa = words(a.name);
  const wb = words(b.name);
  if (!wa.size || !wb.size) return false;
  const common = [...wa].filter((w) => wb.has(w)).length;
  return common / Math.min(wa.size, wb.size) >= 0.6;
}

// ml ↔ oz are comparable; count vs volume is not.
const comparableUnits = (a, b) => (a.unit === 'count') === (b.unit === 'count');

/**
 * Build "your product" from what the user actually photographed:
 * name from Vision; PRICE FROM THE PHOTO wins; size from the photo if visible.
 */
function buildScannedProduct(scanned, web) {
  const photoPrice = parsePrice(scanned.price_usd);
  const photoSize = normalizeSize(scanned.size_value, scanned.size_unit);
  const price = photoPrice || web?.price || null;
  const sz = photoSize || (web ? { size: web.size, unit: web.unit } : null);
  if (!price || !sz) return null;
  return {
    brand: scanned.brand || web?.brand || '',
    name: scanned.product_name || web?.name || '',
    price,
    size: sz.size,
    unit: sz.unit,
    retailer: web?.retailer || '',
    url: web?.url || '',
    image: '',
    priceNote: photoPrice ? 'price from your photo' : web?.retailer ? `web price · ${web.retailer} (no price on photo)` : 'web price (no price on photo)',
  };
}

/**
 * Returns the same shape ResultScreen expects, plus `options` (up to 3 alternatives to switch between):
 * { pair, comparison, options: [{ pair, comparison }], matchType: 'web', scannedSide: 'pink', source: 'web' }
 */
export async function findWebComparison(scanned) {
  if (!API_KEY) throw new WebPriceError('Live price search is not configured.', 'no_key');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
      body: JSON.stringify({
        task: buildTask(scanned).slice(0, 2000),
        mode: 'fast',
        json_format: JSON_FORMAT,
        timeoutOpts: { milliseconds: 28000, behavior: 'return-partial' },
      }),
    });
  } catch (e) {
    throw new WebPriceError('Could not reach the live price service.', 'network');
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    let msg = '';
    try {
      msg = (await res.json())?.message || '';
    } catch {}
    throw new WebPriceError(`Live price search failed (${res.status}). ${msg}`.trim(), 'api');
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw new WebPriceError('Live price answer was unreadable.', 'api');
  }

  const answer = data?.json_content || {};
  const photoSize = normalizeSize(scanned.size_value, scanned.size_unit);
  const webScanned = toProduct(answer.scanned, null, photoSize);
  const mine = buildScannedProduct(scanned, webScanned);
  if (!mine) throw new WebPriceError("We couldn't find a reliable price for this product. Try a photo that shows the price tag.", 'no_data');

  const rawAlts = Array.isArray(answer.alternatives) ? answer.alternatives : answer.alternatives ? [answer.alternatives] : [];
  const alts = rawAlts
    .map((a) => toProduct(a, null, { size: mine.size, unit: mine.unit }))
    .filter((a) => a && comparableUnits(mine, a) && !isSameProduct(mine, a) && !(webScanned && isSameProduct(webScanned, a)));
  if (!alts.length) throw new WebPriceError("We couldn't find a different, comparable product with a real price.", 'no_data');

  const forWomen = scanned.target_gender === 'women';
  const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const sources = (data.sources || []).slice(0, 4);

  const options = alts
    .map((alt, i) => {
      const pair = {
        id: `web_${Date.now()}_${i}`,
        category: scanned.category || 'other',
        quality: 'similar',
        source: 'web',
        pinkLabel: forWomen ? 'PINK VERSION' : 'YOUR PICK',
        priceLabel: `${mine.priceNote === 'price from your photo' ? 'Your photo + live web' : 'Live web estimate'} · ${date}`,
        sources,
        pink: mine,
        alt,
        why_equivalent: alt.why || 'Closest comparable product found on the web; check details before buying.',
      };
      return { pair, comparison: compare(pair) };
    })
    .sort((a, b) => a.comparison.altUnit - b.comparison.altUnit) // cheapest per unit first
    .slice(0, 3);

  return {
    ...options[0],
    options,
    matchType: 'web',
    scannedSide: 'pink',
    source: 'web',
  };
}
