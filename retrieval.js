import fs from "fs";
import path from "path";

let cachedDocs = null;

/**
 * Loads the knowledge base from data/knowledge-base.json plus any
 * additional .json files added under data/uploads/ (where you'll drop
 * your own course material once converted to this format).
 */
function loadDocuments() {
  if (cachedDocs) return cachedDocs;

  const docs = [];

  const basePath = path.join(process.cwd(), "data", "knowledge-base.json");
  if (fs.existsSync(basePath)) {
    const base = JSON.parse(fs.readFileSync(basePath, "utf-8"));
    docs.push(...base);
  }

  const uploadsDir = path.join(process.cwd(), "data", "uploads");
  if (fs.existsSync(uploadsDir)) {
    const files = fs.readdirSync(uploadsDir).filter((f) => f.endsWith(".json"));
    for (const file of files) {
      const content = JSON.parse(fs.readFileSync(path.join(uploadsDir, file), "utf-8"));
      docs.push(...(Array.isArray(content) ? content : [content]));
    }
  }

  cachedDocs = docs;
  return docs;
}

/**
 * Very simple keyword-overlap scoring. This is intentionally not a vector
 * embedding search -- it's a transparent, zero-cost starting point.
 * Swap this out for an embeddings-based retriever later if your knowledge
 * base grows large enough that keyword matching starts missing things.
 */
function scoreDocument(doc, queryWords) {
  const haystack = `${doc.title} ${doc.content} ${doc.code}`.toLowerCase();
  let score = 0;
  for (const word of queryWords) {
    if (word.length < 3) continue;
    const occurrences = haystack.split(word).length - 1;
    score += occurrences;
  }
  return score;
}

export function retrieveRelevantDocs(query, maxResults = 3) {
  const docs = loadDocuments();
  const queryWords = query
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const scored = docs
    .map((doc) => ({ doc, score: scoreDocument(doc, queryWords) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, maxResults).map((item) => item.doc);
}

export function getAllSourceCodes() {
  const docs = loadDocuments();
  const seen = new Map();
  for (const doc of docs) {
    if (!seen.has(doc.code)) {
      seen.set(doc.code, { code: doc.code, title: doc.title });
    }
  }
  return Array.from(seen.values());
}
