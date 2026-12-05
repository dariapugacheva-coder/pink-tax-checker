// Optional AI visuals via Runware (product renders when we have no product photo).
// Docs: POST https://api.runware.ai/v1  [{ taskType: 'imageInference', taskUUID, positivePrompt, model, width, height }]
// Fully graceful: no key / any error → returns null and the app shows its built-in icons.
import { useEffect, useState } from 'react';

const API_KEY = process.env.EXPO_PUBLIC_RUNWARE_API_KEY;
const MODEL = process.env.EXPO_PUBLIC_RUNWARE_MODEL || 'runware:400@1';
const ENDPOINT = 'https://api.runware.ai/v1';
const TIMEOUT_MS = 25000;

export const runwareAvailable = () => !!API_KEY;

const cache = new Map(); // prompt → Promise<url|null>

const uuid = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

async function generate(prompt) {
  if (!API_KEY) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
      body: JSON.stringify([
        {
          taskType: 'imageInference',
          taskUUID: uuid(),
          positivePrompt: prompt,
          model: MODEL,
          width: 512,
          height: 512,
          numberResults: 1,
          outputType: 'URL',
          outputFormat: 'WEBP',
        },
      ]),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data?.find((d) => d.imageURL)?.imageURL || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function generateImage(prompt) {
  if (!API_KEY || !prompt) return Promise.resolve(null);
  if (!cache.has(prompt)) cache.set(prompt, generate(prompt));
  return cache.get(prompt);
}

export const productPrompt = (p, category) =>
  `Clean studio product photo of a ${category ? category.replace('_', ' ') + ' ' : ''}product: ${p.brand} ${p.name}. ` +
  `Single item centered, soft glossy pastel pink background, soft shadow, bright even lighting, high detail, no text overlay.`;

export const stickerPrompt = (mood) =>
  `Cute glossy 3D pink piggy bank mascot sticker, ${mood}, kawaii style, white die-cut sticker border, plain pastel pink background.`;

// React hook: returns an image URL (or null while loading / if unavailable).
export function useGeneratedImage(prompt, enabled = true) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let alive = true;
    setUrl(null);
    if (enabled && prompt && API_KEY) generateImage(prompt).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [prompt, enabled]);
  return url;
}
