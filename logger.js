import fs from "fs";
import path from "path";

const LOG_PATH = path.join(process.cwd(), "data", "chat-log.json");

function readLog() {
  if (!fs.existsSync(LOG_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(LOG_PATH, "utf-8"));
  } catch {
    return [];
  }
}

/**
 * Appends a single question/answer exchange to the log file.
 * This is the data you'll review periodically (see /app/api/insights)
 * to see trending questions and decide what to add to the knowledge base.
 *
 * NOTE: on Vercel's serverless filesystem, writes here are NOT persistent
 * across deployments/cold starts. This works great for local dev and for
 * a quick pilot. For a real production deployment, swap this for a proper
 * database (e.g. Vercel Postgres, Supabase, or even a Google Sheet via API)
 * -- the function signature below (logExchange) is the only thing you'd
 * need to change.
 */
export function logExchange({ question, answer, mode, sourcesUsed }) {
  const log = readLog();
  log.push({
    timestamp: new Date().toISOString(),
    question,
    answer,
    mode,
    sourcesUsed,
  });

  try {
    fs.writeFileSync(LOG_PATH, JSON.stringify(log, null, 2));
  } catch (err) {
    // Fails silently on read-only filesystems (e.g. some serverless envs).
    console.warn("Could not write chat log:", err.message);
  }
}

export function getTopQuestions(limit = 10) {
  const log = readLog();
  const counts = new Map();
  for (const entry of log) {
    const key = entry.question.trim().toLowerCase();
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([question, count]) => ({ question, count }));
}

export function getRecentLog(limit = 50) {
  const log = readLog();
  return log.slice(-limit).reverse();
}
