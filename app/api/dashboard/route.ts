import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { connectors, socialPosts, syncRuns } from "../../../db/schema";
import { requireApiUser, unauthorized } from "../../lib/api-auth";

export async function GET() {
  const user = await requireApiUser();
  if (!user) return unauthorized();
  const db = await getDb();
  const [posts, sources, history] = await Promise.all([
    db.select().from(socialPosts).where(eq(socialPosts.ownerEmail, user.email)).orderBy(desc(socialPosts.publishedAt)).limit(200),
    db.select({ id: connectors.id, provider: connectors.provider, name: connectors.name, externalId: connectors.externalId, status: connectors.status, lastError: connectors.lastError, lastSyncedAt: connectors.lastSyncedAt, syncInterval: connectors.syncInterval }).from(connectors).where(eq(connectors.ownerEmail, user.email)).orderBy(desc(connectors.id)),
    db.select().from(syncRuns).where(eq(syncRuns.ownerEmail, user.email)).orderBy(desc(syncRuns.id)).limit(12),
  ]);
  const summary = posts.reduce((acc, post) => {
    acc.likes += post.likes; acc.comments += post.comments; acc.shares += post.shares; acc.reach += post.reach; acc.impressions += post.impressions;
    return acc;
  }, { likes: 0, comments: 0, shares: 0, reach: 0, impressions: 0 });
  return Response.json({ ok: true, posts, sources, history, summary: { ...summary, posts: posts.length, interactions: summary.likes + summary.comments + summary.shares } });
}
