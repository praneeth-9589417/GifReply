import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini fallback
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    try {
      geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } catch (e) {
      console.warn("Gemini client initialization failed:", e);
    }
  }
  return geminiClient;
}

const BANNED_GENERIC_KEYWORDS = new Set([
  'answer', 'question', 'reply', 'statement', 'sentence', 'text', 'word', 'response', 'prompt'
]);

function numberToWords(num: number): string {
  if (num === 0) return 'zero';
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  if (num < 0) return 'negative ' + numberToWords(-num);
  if (num < 20) return ones[num];
  if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + ones[num % 10] : '');
  if (num < 1000) return ones[Math.floor(num / 100)] + ' hundred' + (num % 100 !== 0 ? ' ' + numberToWords(num % 100) : '');
  return String(num);
}

function evaluateMathExpression(sentence: string): string | null {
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
 * Clean up text output from AI into clean search tokens
 */
function extractSearchTerms(rawText: string): string[] {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => {
      const lower = l.toLowerCase();
      return (
        l.length > 0 &&
        !lower.startsWith('based on') &&
        !lower.startsWith('here are') &&
        !lower.startsWith('i have') &&
        !lower.startsWith('note:') &&
        !lower.startsWith('output:')
      );
    });

  const joined = lines.join(', ');
  const parts = joined
    .replace(/["'`.*_#;:!?\(\)\[\]]/g, '')
    .split(/,|\//)
    .map((p) => p.trim().toLowerCase())
    .filter((p) => p.length > 1 && !BANNED_GENERIC_KEYWORDS.has(p));

  return Array.from(new Set(parts)).slice(0, 3);
}

/**
 * Fast Single-Step AI: Understand sentence & extract targeted search terms (Multilingual: Telugu, Hindi, English, Slang, Tech)
 */
async function generateSearchKeywords(sentence: string): Promise<{ primary: string; terms: string[] }> {
  const mathResult = evaluateMathExpression(sentence);
  if (mathResult) {
    return { primary: mathResult, terms: [mathResult, 'counting'] };
  }

  const prompt = `You are a straightforward, accurate multilingual GIF search keyword generator.
Understand the user's message in ANY language (English, Telugu like "enti bro idi" or Telugu script "ఎంటి బ్రో ఇది", Hindi, Hinglish, slang, memes, technical terms) and generate 1 to 2 straightforward, highly targeted English search terms.

Rules:
- Be completely STRAIGHTFORWARD, ACCURATE, and LITERAL.
- Telugu / Indian phrases:
  * "enti bro idi" / "entra idi" -> shocked, confused
  * "bhayya code pani cheyatledu" -> coding, bug
  * "bagunava" / "బాగున్నావా" -> happy wave, hello
  * "em chestunnav" / "ఏం చేస్తున్నావ్" -> typing, watching
  * "brahmanandam" / "ali comedy" -> brahmanandam, comedy
  * "keka" / "thopu" / "iragadeesav" -> celebration, cheering
- Tech topics (e.g., "python", "javascript", "linux"):
  * "python" -> python, coding
  * "javascript" -> javascript, coding
- Output 1 to 2 search terms separated by comma on a single line. Output ONLY the terms.

Examples:
User: "What is DP?" -> copy, fake
User: "python" -> python, coding
User: "enti bro idi" -> shocked, confused
User: "2+2" -> four, counting
User: "finally completed my assignment" -> celebration, victory
User: "this code is not working" -> coding, frustrated

User: "${sentence}"
Terms:`;

  // 1. Try DevToolbox Worker AI
  try {
    const aiRes = await fetch("https://devtoolbox-api.devtoolbox-api.workers.dev/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: AbortSignal.timeout(3000),
    });

    if (aiRes.ok) {
      const data = await aiRes.json();
      const raw = data.response || data.result || "";
      const terms = extractSearchTerms(raw);
      if (terms.length > 0) {
        return { primary: terms[0], terms };
      }
    }
  } catch (err) {
    console.warn("Primary AI API call timed out or failed, using fast heuristics / Gemini fallback...", err);
  }

  // 2. Gemini fallback
  try {
    const ai = getGemini();
    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      const raw = (response.text || "").trim();
      const terms = extractSearchTerms(raw);
      if (terms.length > 0) {
        return { primary: terms[0], terms };
      }
    }
  } catch (err) {
    console.warn("Gemini fallback error:", err);
  }

  // 3. Fast built-in multilingual heuristics
  const lower = sentence.toLowerCase();
  if (lower.includes("python")) return { primary: "python", terms: ["python", "coding"] };
  if (lower.includes("enti") || lower.includes("entra") || lower.includes("what is this") || lower.includes("😭")) {
    return { primary: "confused", terms: ["confused", "shocked"] };
  }
  if (lower.includes("bhayya") || lower.includes("pani cheyatledu") || lower.includes("bug") || lower.includes("not working")) {
    return { primary: "coding", terms: ["coding", "frustrated"] };
  }
  if (lower.includes("bagunava") || lower.includes("hello") || lower.includes("hi")) {
    return { primary: "greeting", terms: ["wave", "hello"] };
  }
  if (lower.includes("assignment") || lower.includes("done") || lower.includes("won")) {
    return { primary: "celebration", terms: ["celebration", "victory"] };
  }
  if (lower.includes("exam") || lower.includes("panic")) {
    return { primary: "exam panic", terms: ["panic", "stressed"] };
  }
  if (lower.includes("lmao") || lower.includes("lol") || lower.includes("haha")) {
    return { primary: "laughing", terms: ["laughing", "lol"] };
  }

  return { primary: "reaction", terms: ["reaction", "meme"] };
}

/**
 * Helper to query GIFSnap API with fast timeout
 */
async function queryGifSnap(q: string): Promise<any[]> {
  try {
    const res = await fetch(`https://gifsnap.com/api/v1/gifs/search?q=${encodeURIComponent(q)}`, {
      signal: AbortSignal.timeout(3000),
    });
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

/**
 * Instant In-Memory Relevance Scoring for straightforward accuracy
 */
function scoreCandidateRelevance(gif: any, sentence: string, keyword: string): number {
  const title = (gif.title || "").toLowerCase();
  const s = sentence.toLowerCase().trim();
  const k = keyword.toLowerCase().trim();
  let score = 0;

  // Number / Math direct entities
  const numberWords = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen",
    "nineteen", "twenty", "thirty", "forty", "fifty", "hundred"
  ];
  for (const num of numberWords) {
    if (k === num || s.includes(num)) {
      if (
        title.includes(`number ${num}`) ||
        title.includes(`count ${num}`) ||
        title.includes(`cartoon number ${num}`) ||
        title.includes(`${num} fingers`) ||
        title.includes(`number 4`) ||
        title.includes(`number 5`) ||
        title.includes(`number 2`)
      ) {
        score += 50;
      }
      // Penalize unrelated pop culture brand names or music clips
      if (
        title.includes("films") ||
        title.includes("by diddy") ||
        title.includes("bikini") ||
        title.includes("tropical beach") ||
        title.includes("days gif") ||
        title.includes("tree hug")
      ) {
        score -= 40;
      }
    }
  }

  // Tech / Coding / Bug direct entities
  if (k.includes("python") || k.includes("code") || k.includes("program") || k.includes("bug") || s.includes("python") || s.includes("code") || s.includes("pani cheyatledu") || s.includes("not working")) {
    if (
      title.includes("coding") ||
      title.includes("code") ||
      title.includes("python") ||
      title.includes("developer") ||
      title.includes("programmer") ||
      title.includes("typing") ||
      title.includes("computer") ||
      title.includes("frustrated") ||
      title.includes("headache") ||
      title.includes("screaming") ||
      title.includes("rage") ||
      title.includes("tech")
    ) {
      score += 45;
    }
    // Penalize literal insects/animals
    if (title.includes("pumpkin bug") || title.includes("insect") || title.includes("beetle") || title.includes("crawling") || title.includes("white snake") || title.includes("coils snake") || title.includes("reptile")) {
      score -= 50;
    }
  }

  // Exact word matches
  const words = (s + " " + k).split(/\s+/).filter((w) => w.length > 2);
  for (const w of words) {
    if (title.includes(w)) {
      score += 15;
    }
  }

  return score;
}

/**
 * Fetch candidate GIFs in parallel, score and return immediately (Zero Double AI Lag)
 */
async function fetchCandidateGifs(sentence: string, primaryKeyword: string, terms: string[]): Promise<any[]> {
  const allGifsMap = new Map<string, any>();

  // Primary translated English terms get priority
  const queriesToRun: string[] = [];
  for (const term of terms) {
    if (term && !queriesToRun.includes(term)) queriesToRun.push(term);
    const subWords = term.split(/\s+/).filter((w) => w.length > 2);
    for (const sw of subWords) {
      if (!queriesToRun.includes(sw)) queriesToRun.push(sw);
    }
  }

  // Add primary keyword if not already added
  if (primaryKeyword && !queriesToRun.includes(primaryKeyword)) {
    queriesToRun.unshift(primaryKeyword);
  }

  // Fetch top candidate queries in parallel
  const fetchPromises = queriesToRun.slice(0, 4).map((t) => queryGifSnap(t));
  const results = await Promise.allSettled(fetchPromises);

  for (const res of results) {
    if (res.status === "fulfilled" && Array.isArray(res.value)) {
      for (const g of res.value) {
        if (!allGifsMap.has(g.id)) {
          allGifsMap.set(g.id, g);
        }
      }
    }
  }

  // Guaranteed fallback if search yielded no results
  if (allGifsMap.size === 0) {
    const fallbackList = ["reaction", "shocked", "confused", "funny"];
    for (const fb of fallbackList) {
      const fbData = await queryGifSnap(fb);
      if (fbData.length > 0) {
        for (const g of fbData) {
          allGifsMap.set(g.id, g);
        }
        break;
      }
    }
  }

  const allGifs = Array.from(allGifsMap.values());

  // Instant in-memory straightforward scoring sort (puts the best match at index 0)
  allGifs.sort((a, b) => {
    const scoreA = scoreCandidateRelevance(a, sentence, primaryKeyword);
    const scoreB = scoreCandidateRelevance(b, sentence, primaryKeyword);
    return scoreB - scoreA;
  });

  return allGifs;
}

// Ultra-fast single-stage API reply endpoint
app.post("/api/reply", async (req, res) => {
  const { sentence } = req.body;
  if (!sentence || typeof sentence !== "string") {
    return res.status(400).json({ error: "Sentence is required" });
  }

  try {
    const cleanSentence = sentence.trim();

    // Single AI stage: Understand sentence intent (Telugu, English, Math, Slang)
    const { primary: keyword, terms } = await generateSearchKeywords(cleanSentence);

    // Parallel GIF search & instant in-memory relevance ranking
    const gifs = await fetchCandidateGifs(cleanSentence, keyword, terms);

    const selectedGif = gifs[0] || null;

    return res.json({
      sentence: cleanSentence,
      keyword,
      searchTerms: terms,
      selectedGif,
      allGifs: gifs,
      selectedGifIndex: 0,
    });
  } catch (error: any) {
    console.error("Pipeline error:", error);
    return res.status(500).json({ error: error.message || "Failed to process reaction" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GifReply server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
