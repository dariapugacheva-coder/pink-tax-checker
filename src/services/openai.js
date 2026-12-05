// DEMO ONLY: the key is read from EXPO_PUBLIC_OPENAI_API_KEY and is bundled into the app.
// In production, send the photo to your own backend and call OpenAI from there.
const API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
const MODEL = process.env.EXPO_PUBLIC_OPENAI_MODEL || 'gpt-4o-mini';
const TIMEOUT_MS = 30000;

const CATEGORIES = ['razor', 'shampoo', 'conditioner', 'deodorant', 'body_wash', 'lotion', 'shaving_cream', 'other'];

const PROMPT = `Identify the consumer product in this image. It may be a photo of the product, a shelf price tag, or a screenshot of an online store listing. Read the brand, product name, size and the listed price from any visible text.
Return ONLY a JSON object with exactly these keys:
{
  "brand": string,
  "product_name": string,
  "category": one of ${JSON.stringify(CATEGORIES)},
  "target_gender": "women" | "men" | "neutral",
  "size_value": number or null — package size from the label or listing (e.g. "12 FL OZ" → 12 with "oz"; "500 ml / 16.9 FL OZ" → 16.9 with "oz"; "3 ct" → 3 with "count"),
  "size_unit": "oz" | "ml" | "count" | null,
  "price_usd": number or null — the main listed price for the whole package exactly as shown (e.g. "$14.89" → 14.89). NOT the per-unit price like "$1.24/fl oz". null if no price is visible. Never guess,
  "key_features": array of short strings (e.g. "5 blades", "aluminum-free")
}
If you cannot identify a product, return {"brand":"","product_name":"","category":"other","target_gender":"neutral","size_value":null,"size_unit":null,"price_usd":null,"key_features":[]}.`;

export class ScanError extends Error {
  constructor(message, kind) {
    super(message);
    this.kind = kind; // 'no_key' | 'network' | 'api' | 'parse' | 'not_found'
  }
}

// Make sure every field exists and has a sane type, whatever the model returned.
function sanitize(raw) {
  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
  return {
    brand: typeof raw.brand === 'string' ? raw.brand : '',
    product_name: typeof raw.product_name === 'string' ? raw.product_name : '',
    category: CATEGORIES.includes(raw.category) ? raw.category : 'other',
    target_gender: ['women', 'men', 'neutral'].includes(raw.target_gender) ? raw.target_gender : 'neutral',
    size_value: num(raw.size_value),
    size_unit: ['oz', 'ml', 'count'].includes(raw.size_unit) ? raw.size_unit : null,
    price_usd: num(raw.price_usd),
    key_features: Array.isArray(raw.key_features) ? raw.key_features.filter((f) => typeof f === 'string') : [],
  };
}

export async function recognizeProduct(base64) {
  if (!API_KEY) throw new ScanError('OpenAI API key is missing. Add it to .env and restart.', 'no_key');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res;
  try {
    res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
      body: JSON.stringify({
        model: MODEL,
        response_format: { type: 'json_object' },
        max_tokens: 400,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: PROMPT },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64}`, detail: 'low' } },
            ],
          },
        ],
      }),
    });
  } catch (e) {
    throw new ScanError('Could not reach OpenAI. Check your internet connection.', 'network');
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.json())?.error?.message || '';
    } catch {}
    throw new ScanError(`OpenAI error ${res.status}. ${detail}`.trim(), 'api');
  }

  let parsed;
  try {
    const data = await res.json();
    parsed = JSON.parse(data.choices[0].message.content);
  } catch (e) {
    throw new ScanError('Could not read the AI answer. Please try again.', 'parse');
  }

  const product = sanitize(parsed || {});
  if (!product.brand && !product.product_name) {
    throw new ScanError("We couldn't recognize a product. Try a closer, brighter photo of the label.", 'not_found');
  }
  return product;
}
