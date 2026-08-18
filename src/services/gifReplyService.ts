import { GifItem } from '../types';

export interface GifReplyResult {
  keyword: string;
  searchTerms: string[];
  selectedGif: GifItem | null;
  allGifs: GifItem[];
  selectedGifIndex: number;
}

export function numberToWords(num: number): string {
  if (num === 0) return 'zero';
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  if (num < 0) return 'negative ' + numberToWords(-num);
  if (num < 20) return ones[num];
  if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + ones[num % 10] : '');
  if (num < 1000) return ones[Math.floor(num / 100)] + ' hundred' + (num % 100 !== 0 ? ' ' + numberToWords(num % 100) : '');
  return String(num);
}

export function evaluateMathExpression(sentence: string): string | null {
  const clean = sentence
    .toLowerCase()
    .replace(/what is|calculate|solve|\?|\=/g, ' ')
    .trim();

  const mathMatch = clean.match(/^(\d+(?:\.\d+)?)\s*([\+\-\*\/xX×÷])\s*(\d+(?:\.\d+)?)$/);
  if (mathMatch) {
    const a = parseFloat(mathMatch[1]);
    const op = mathMatch[2];
    const b = parseFloat(mathMatch[3]);
    let res = 0;
    if (op === '+') res = a + b;
    else if (op === '-') res = a - b;
    else if (op === '*' || op === 'x' || op === 'X' || op === '×') res = a * b;
    else if (op === '/' || op === '÷') res = b !== 0 ? a / b : 0;

    const intRes = Math.round(res);
    return numberToWords(intRes);
  }
  return null;
}

/**
 * End-to-end full pipeline execution via backend API
 */
export async function getGifReply(sentence: string): Promise<GifReplyResult> {
  const cleanSentence = sentence.trim();

  const res = await fetch('/api/reply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sentence: cleanSentence }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Server responded with ${res.status}`);
  }

  const data = await res.json();
  return {
    keyword: data.keyword || 'reaction',
    searchTerms: data.searchTerms || [data.keyword || 'reaction'],
    selectedGif: data.selectedGif || null,
    allGifs: data.allGifs || [],
    selectedGifIndex: data.selectedGifIndex ?? 0,
  };
}

/**
 * Direct client search helper if needed
 */
export async function searchGifs(keyword: string): Promise<GifItem[]> {
  const cleanKey = keyword.trim().toLowerCase();
  try {
    const res = await fetch(`https://gifsnap.com/api/v1/gifs/search?q=${encodeURIComponent(cleanKey)}`);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data) && json.data.length > 0) {
        return json.data;
      }
    }
  } catch {
    // continue
  }

  try {
    const res = await fetch(`/api/gifs/search?q=${encodeURIComponent(cleanKey)}`);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.data) && json.data.length > 0) {
        return json.data;
      }
    }
  } catch {
    // continue
  }

  return [];
}

export function pickRandomGif(gifs: GifItem[]): { gif: GifItem | null; index: number } {
  if (!gifs || gifs.length === 0) {
    return { gif: null, index: -1 };
  }
  const randomIndex = Math.floor(Math.random() * gifs.length);
  return {
    gif: gifs[randomIndex],
    index: randomIndex,
  };
}
