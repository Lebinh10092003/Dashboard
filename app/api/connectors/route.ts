import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { connectors, socialPosts, syncRuns } from "../../../db/schema";
import { requireApiUser, unauthorized } from "../../lib/api-auth";
import { encryptSecret } from "../../lib/crypto";
import { testProvider, type ProviderName } from "../../lib/providers";

export async function GET() {
  const user = await requireApiUser();
  if (!user) return unauthorized();

  const db = await getDb();
  const rows = await db
    .select({
      id: connectors.id,
      provider: connectors.provider,
      name: connectors.name,
      externalId: connectors.externalId,
      apiVersion: connectors.apiVersion,
      status: connectors.status,
      lastError: connectors.lastError,
      lastSyncedAt: connectors.lastSyncedAt,
      syncInterval: connectors.syncInterval,
      createdAt: connectors.createdAt,
    })
    .from(connectors)
    .where(eq(connectors.ownerEmail, user.email))
    .orderBy(desc(connectors.id));
  return Response.json({ ok: true, connectors: rows });
}

export async function POST(request: Request) {
  const user = await requireApiUser();
  if (!user) return unauthorized();
  const body = (await request.json()) as {
    id?: number;
    provider?: ProviderName;
    name?: string;
    externalId?: string;
    accessToken?: string;
    apiVersion?: string;
    syncInterval?: number;
    testOnly?: boolean;
  };
  const provider = body.provider;
  const name = body.name?.trim();
  const externalId = body.externalId?.trim();
  const token = body.accessToken?.trim();
  if (
    !provider ||
    !["facebook", "zalo"].includes(provider) ||
    !name ||
    !externalId ||
    (!token && !body.id)
  )
    return Response.json(
      { ok: false, error: "Vui lòng nhập đầy đủ nền tảng, tên kênh, ID và Access Token" },
      { status: 400 }
    );

  const apiVersion =
    provider === "facebook" ? body.apiVersion?.trim() || "v25.0" : "v2.0";

  try {
    const verified = await testProvider(
      { provider, externalId, apiVersion },
      token!
    );
    if (body.testOnly) return Response.json({ ok: true, verified });
    const encrypted = await encryptSecret(token!);
    const db = await getDb();
    if (body.id) {
      await db
        .update(connectors)
        .set({
          provider,
          name,
          externalId,
          apiVersion,
          tokenCipher: encrypted.cipher,
          tokenIv: encrypted.iv,
          syncInterval: Math.max(15, Number(body.syncInterval || 60)),
          status: "connected",
          lastError: null,
          updatedAt: new Date().toISOString(),
        })
        .where(and(eq(connectors.id, body.id), eq(connectors.ownerEmail, user.email)));
    } else {
      await db
        .insert(connectors)
        .values({
          ownerEmail: user.email,
          provider,
          name,
          externalId,
          apiVersion,
          tokenCipher: encrypted.cipher,
          tokenIv: encrypted.iv,
          syncInterval: Math.max(15, Number(body.syncInterval || 60)),
          status: "connected",
        })
        .onConflictDoUpdate({
          target: [connectors.ownerEmail, connectors.provider, connectors.externalId],
          set: {
            name,
            apiVersion,
            tokenCipher: encrypted.cipher,
            tokenIv: encrypted.iv,
            syncInterval: Math.max(15, Number(body.syncInterval || 60)),
            status: "connected",
            lastError: null,
            updatedAt: new Date().toISOString(),
          },
        });
    }
    return Response.json({ ok: true, verified });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Không kiểm tra được kết nối API",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const user = await requireApiUser();
  if (!user) return unauthorized();
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id)
    return Response.json({ ok: false, error: "Thiếu mã kết nối" }, { status: 400 });

  const db = await getDb();
  await db
    .delete(socialPosts)
    .where(and(eq(socialPosts.connectorId, id), eq(socialPosts.ownerEmail, user.email)));
  await db
    .delete(syncRuns)
    .where(and(eq(syncRuns.connectorId, id), eq(syncRuns.ownerEmail, user.email)));
  await db
    .delete(connectors)
    .where(and(eq(connectors.id, id), eq(connectors.ownerEmail, user.email)));
  return Response.json({ ok: true });
}
