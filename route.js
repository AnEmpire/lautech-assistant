import { getTopQuestions, getRecentLog } from "../../../lib/logger";

/**
 * GET /api/insights
 * Returns the most frequently asked questions and the recent chat log.
 * This is the "review" half of your self-improving loop: visit this
 * endpoint periodically (or build a small dashboard page around it)
 * to see what students are asking most, then add documents to
 * data/uploads/ to cover any gaps you spot.
 */
export async function GET() {
  const topQuestions = getTopQuestions(20);
  const recent = getRecentLog(50);

  return Response.json({ topQuestions, recent });
}
