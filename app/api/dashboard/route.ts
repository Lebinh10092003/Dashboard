import { and, desc, eq, gte, lte } from "drizzle-orm";
import { getDb } from "../../../db";
import { connectors, socialPosts, syncRuns } from "../../../db/schema";
import { requireApiUser, unauthorized } from "../../lib/api-auth";

export async function GET(request: Request) {
  const user = await requireApiUser();
  if (!user) return unauthorized();

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const db = await getDb();

  // Build date filter conditions (publishedAt stored as ISO text strings)
  const dateFilters = [];
  if (from) dateFilters.push(gte(socialPosts.publishedAt, from));
  if (to) {
    // Include full "to" day: append end-of-day suffix for text comparison
    const toEndOfDay = `${to}T23:59:59.999Z`;
    dateFilters.push(lte(socialPosts.publishedAt, toEndOfDay));
  }

  const baseCondition = eq(socialPosts.ownerEmail, user.email);
  const whereCondition =
    dateFilters.length > 0
      ? and(baseCondition, ...dateFilters)
      : baseCondition;

  const [posts, sources, history] = await Promise.all([
    db
      .select()
      .from(socialPosts)
      .where(whereCondition)
      .orderBy(desc(socialPosts.publishedAt))
      .limit(500),
    db
      .select({
        id: connectors.id,
        provider: connectors.provider,
        name: connectors.name,
        externalId: connectors.externalId,
        status: connectors.status,
        lastError: connectors.lastError,
        lastSyncedAt: connectors.lastSyncedAt,
        syncInterval: connectors.syncInterval,
      })
      .from(connectors)
      .where(eq(connectors.ownerEmail, user.email))
      .orderBy(desc(connectors.id)),
    db
      .select()
      .from(syncRuns)
      .where(eq(syncRuns.ownerEmail, user.email))
      .orderBy(desc(syncRuns.id))
      .limit(12),
  ]);

  const summary = posts.reduce(
    (acc, post) => {
      acc.likes += post.likes;
      acc.comments += post.comments;
      acc.shares += post.shares;
      acc.reach += post.reach;
      acc.impressions += post.impressions;
      return acc;
    },
    { likes: 0, comments: 0, shares: 0, reach: 0, impressions: 0 }
  );

  return Response.json({
    ok: true,
    posts,
    sources,
    history,
    summary: {
      ...summary,
      posts: posts.length,
      interactions: summary.likes + summary.comments + summary.shares,
    },
  });
}
