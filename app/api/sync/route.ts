import { and, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { connectors, socialPosts, syncRuns } from "../../../db/schema";
import { requireApiUser, unauthorized } from "../../lib/api-auth";
import { decryptSecret } from "../../lib/crypto";
import { fetchProviderPosts, type ProviderName } from "../../lib/providers";

export async function POST(request: Request) {
  const user = await requireApiUser();
  if (!user) return unauthorized();
  const body = (await request.json().catch(() => ({}))) as {
    connectorId?: number;
  };

  const db = await getDb();
  const rows = body.connectorId
    ? await db
        .select()
        .from(connectors)
        .where(
          and(
            eq(connectors.ownerEmail, user.email),
            eq(connectors.id, Number(body.connectorId))
          )
        )
    : await db
        .select()
        .from(connectors)
        .where(eq(connectors.ownerEmail, user.email));
  if (!rows.length)
    return Response.json(
      { ok: false, error: "Chưa có kênh dữ liệu nào được cấu hình" },
      { status: 400 }
    );

  let fetchedTotal = 0;
  const results: Array<{
    id: number;
    ok: boolean;
    count: number;
    error?: string;
  }> = [];
  for (const connector of rows) {
    const [run] = await db
      .insert(syncRuns)
      .values({ ownerEmail: user.email, connectorId: connector.id })
      .returning();
    try {
      const token = await decryptSecret(connector.tokenCipher, connector.tokenIv);
      const fetched = await fetchProviderPosts(
        {
          provider: connector.provider as ProviderName,
          externalId: connector.externalId,
          apiVersion: connector.apiVersion,
        },
        token
      );
      for (const post of fetched) {
        await db
          .insert(socialPosts)
          .values({
            ownerEmail: user.email,
            connectorId: connector.id,
            providerPostId: post.providerPostId,
            provider: connector.provider,
            channelName: connector.name,
            message: post.message,
            permalink: post.permalink,
            publishedAt: post.publishedAt,
            likes: post.likes,
            comments: post.comments,
            shares: post.shares,
            reach: post.reach,
            impressions: post.impressions,
          })
          .onConflictDoUpdate({
            target: [socialPosts.connectorId, socialPosts.providerPostId],
            set: {
              channelName: connector.name,
              message: post.message,
              permalink: post.permalink,
              publishedAt: post.publishedAt,
              likes: post.likes,
              comments: post.comments,
              shares: post.shares,
              reach: post.reach,
              impressions: post.impressions,
              updatedAt: new Date().toISOString(),
            },
          });
      }
      fetchedTotal += fetched.length;
      await db
        .update(connectors)
        .set({
          status: "connected",
          lastError: null,
          lastSyncedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .where(eq(connectors.id, connector.id));
      await db
        .update(syncRuns)
        .set({
          status: "success",
          fetchedCount: fetched.length,
          completedAt: new Date().toISOString(),
        })
        .where(eq(syncRuns.id, run.id));
      results.push({ id: connector.id, ok: true, count: fetched.length });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Lỗi đồng bộ không xác định";
      await db
        .update(connectors)
        .set({
          status: "error",
          lastError: message,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(connectors.id, connector.id));
      await db
        .update(syncRuns)
        .set({
          status: "error",
          error: message,
          completedAt: new Date().toISOString(),
        })
        .where(eq(syncRuns.id, run.id));
      results.push({ id: connector.id, ok: false, count: 0, error: message });
    }
  }
  const failed = results.filter((item) => !item.ok).length;
  return Response.json(
    {
      ok: failed === 0,
      partial: failed > 0 && failed < results.length,
      fetchedTotal,
      results,
    },
    { status: failed === results.length ? 502 : 200 }
  );
}
