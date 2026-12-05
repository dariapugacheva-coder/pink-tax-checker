import db from '../../data/products.json';

const ML_PER_OZ = 29.5735;

const normalize = (s) =>
  (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);

// Share of words in `a` that also appear in `b` (0..1).
const overlap = (a, b) => {
  const wa = normalize(a);
  const wb = new Set(normalize(b));
  if (!wa.length || !wb.size) return 0;
  return wa.filter((w) => wb.has(w)).length / wa.length;
};

const brandMatches = (scannedBrand, dbBrand) => {
  const s = normalize(scannedBrand).join(' ');
  const d = normalize(dbBrand).join(' ');
  return !!s && !!d && (s.includes(d) || d.includes(s));
};

const toBaseSize = (size, unit) => (unit === 'ml' ? size / ML_PER_OZ : size);

export const unitPrice = (p) => p.price / toBaseSize(p.size, p.unit);

export const unitLabel = (unit) => (unit === 'count' ? 'each' : 'oz');

// Compare a pink product against its alternative, per unit.
export function compare(pair) {
  const pinkUnit = unitPrice(pair.pink);
  const altUnit = unitPrice(pair.alt);
  // What the same quantity as the pink product would cost with the alternative.
  const altForSameQty = altUnit * toBaseSize(pair.pink.size, pair.pink.unit);
  const rawSavings = pair.pink.price - altForSameQty;
  const rawPercent = pinkUnit > 0 ? ((pinkUnit - altUnit) / pinkUnit) * 100 : 0;
  const savings = Math.max(0, rawSavings);
  return {
    pinkUnit,
    altUnit,
    savings: Math.round(savings * 100) / 100,
    percent: Math.max(0, Math.round(rawPercent)),
    rawPercent,
    // Pink tax = the alternative is really cheaper per unit (≥2% and ≥10¢ on this package).
    hasPinkTax: rawSavings >= 0.1 && rawPercent >= 2,
  };
}

function scoreSide(scanned, product) {
  let score = 0;
  if (brandMatches(scanned.brand, product.brand)) score += 3;
  score += 3 * overlap(scanned.product_name, product.name);
  (scanned.key_features || []).forEach((f) => {
    score += 0.5 * overlap(f, product.name);
  });
  return score;
}

/**
 * Find the best pair for a scanned product (from OpenAI Vision JSON).
 * Returns { pair, comparison, matchType, scannedSide } or { matchType: 'none' }.
 *   matchType: 'exact' | 'similar' | 'none'
 *   scannedSide: 'pink' (user holds the pricier one) | 'alt' (already the cheaper one)
 */
export function findMatch(scanned) {
  if (!scanned) return { matchType: 'none' };
  const candidates = db.pairs.filter(
    (p) => !scanned.category || scanned.category === 'other' || p.category === scanned.category
  );
  const pool = candidates.length ? candidates : [];

  let best = null;
  pool.forEach((pair) => {
    const pinkScore = scoreSide(scanned, pair.pink);
    const altScore = scoreSide(scanned, pair.alt);
    const side = altScore > pinkScore ? 'alt' : 'pink';
    const score = Math.max(pinkScore, altScore);
    if (!best || score > best.score) best = { pair, score, side };
  });

  if (!best) return { matchType: 'none' };

  // Exact = brand + most of the name matches. Otherwise only "similar" within the category.
  const isExact = best.score >= 4.5;
  if (!isExact && scanned.category === 'other') return { matchType: 'none' };

  // Gender-marketing hint: a men's/neutral scan matched weakly is treated as the alt side.
  let side = best.side;
  if (!isExact && scanned.target_gender && scanned.target_gender !== 'women') side = 'alt';

  return {
    pair: best.pair,
    comparison: compare(best.pair),
    matchType: isExact ? 'exact' : 'similar',
    scannedSide: side,
  };
}

export function getDemoResult() {
  const pair = db.pairs.find((p) => p.id === db.demo_pair_id) || db.pairs[0];
  return {
    pair,
    comparison: compare(pair),
    matchType: 'exact',
    scannedSide: 'pink',
    scanned: { brand: pair.pink.brand, product_name: pair.pink.name, category: pair.category },
    isDemo: true,
  };
}

export const priceSource = db.price_source || 'Sample prices';

/**
 * Honest comparison status for any result.
 * key: 'exact' | 'similar' | 'no_difference' | 'better_deal' | 'no_match'
 */
export function getStatus(result) {
  if (!result || result.matchType === 'none' || !result.pair) {
    return { key: 'no_match', label: 'NO VERIFIED MATCH', hasPinkTax: false };
  }
  // Only for our local list: the user scanned the men's/cheaper side of a known pair.
  if (result.scannedSide === 'alt') return { key: 'better_deal', label: 'ALREADY THE BETTER DEAL', hasPinkTax: false };
  const c = result.comparison;
  if (c.hasPinkTax) {
    if (result.pair.source === 'web') return { key: 'web', label: 'LIVE WEB ESTIMATE', hasPinkTax: true };
    const exact = result.pair.quality === 'exact' && result.matchType === 'exact';
    return { key: exact ? 'exact' : 'similar', label: exact ? 'EXACT MATCH' : 'SIMILAR ALTERNATIVE', hasPinkTax: true };
  }
  // The alternative is clearly MORE expensive per unit → your pick is the better deal.
  if (c.rawPercent <= -2) return { key: 'better_deal', label: 'ALREADY THE BETTER DEAL', hasPinkTax: false };
  return { key: 'no_difference', label: 'NO REAL PRICE DIFFERENCE', hasPinkTax: false };
}

/** Local exact match: if the photo shows a price, it overrides our list price for the scanned product. */
export function applyPhotoPrice(result, scanned) {
  const photo = typeof scanned?.price_usd === 'number' && scanned.price_usd > 0 ? Math.round(scanned.price_usd * 100) / 100 : null;
  if (!photo || !result?.pair || result.scannedSide !== 'pink') return result;
  const pair = { ...result.pair, pink: { ...result.pair.pink, price: photo, priceNote: 'price from your photo' }, priceLabel: `Your photo + ${priceSource}` };
  return { ...result, pair, comparison: compare(pair) };
}

export const sizeLabel = (p) => (p.unit === 'count' ? `${p.size} ct` : `${p.size} oz`);
