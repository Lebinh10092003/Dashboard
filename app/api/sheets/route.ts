import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { sheetConfigs, socialPosts } from "../../../db/schema";
import { requireApiUser, unauthorized } from "../../lib/api-auth";
import { decryptSecret, encryptSecret } from "../../lib/crypto";

function validEndpoint(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      ["script.google.com", "script.googleusercontent.com"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}

export async function GET() {
  const user = await requireApiUser();
  if (!user) return unauthorized();
  const db = await getDb();
  const [config] = await db
    .select({
      endpoint: sheetConfigs.endpoint,
      sheetName: sheetConfigs.sheetName,
      updatedAt: sheetConfigs.updatedAt,
    })
    .from(sheetConfigs)
    .where(eq(sheetConfigs.ownerEmail, user.email))
    .limit(1);
  return Response.json({ ok: true, config: config || null });
}

export async function POST(request: Request) {
  const user = await requireApiUser();
  if (!user) return unauthorized();
  const body = (await request.json()) as {
    action?: "save" | "test" | "push";
    endpoint?: string;
    sheetName?: string;
    secret?: string;
  };
  const db = await getDb();
  if (body.action === "save" || body.action === "test") {
    const [existing] = await db
      .select()
      .from(sheetConfigs)
      .where(eq(sheetConfigs.ownerEmail, user.email))
      .limit(1);
    const endpoint = body.endpoint?.trim() || existing?.endpoint || "";
    const secret = body.secret?.trim() || "";
    if (!validEndpoint(endpoint))
      return Response.json(
        { ok: false, error: "URL phải là Web app chính thức của Google Apps Script" },
        { status: 400 }
      );
    if (!secret && !existing)
      return Response.json({ ok: false, error: "Vui lòng nhập mã bí mật" }, { status: 400 });
    const encrypted = secret
      ? await encryptSecret(secret)
      : { cipher: existing!.secretCipher, iv: existing!.secretIv };
    const sheetName =
      body.sheetName?.trim() || existing?.sheetName || "Dashboard MXH";
    await db
      .insert(sheetConfigs)
      .values({
        ownerEmail: user.email,
        endpoint,
        sheetName,
        secretCipher: encrypted.cipher,
        secretIv: encrypted.iv,
      })
      .onConflictDoUpdate({
        target: sheetConfigs.ownerEmail,
        set: {
          endpoint,
          sheetName,
          secretCipher: encrypted.cipher,
          secretIv: encrypted.iv,
          updatedAt: new Date().toISOString(),
        },
      });
    if (body.action === "save") return Response.json({ ok: true });
  }

  const [config] = await db
    .select()
    .from(sheetConfigs)
    .where(eq(sheetConfigs.ownerEmail, user.email))
    .limit(1);
  if (!config)
    return Response.json(
      { ok: false, error: "Chưa cấu hình Google Sheets" },
      { status: 400 }
    );
  const posts = await db
    .select()
    .from(socialPosts)
    .where(eq(socialPosts.ownerEmail, user.email))
    .orderBy(desc(socialPosts.publishedAt))
    .limit(500);
  const summary = posts.reduce(
    (acc, post) => {
      acc.comments += post.comments;
      acc.shares += post.shares;
      acc.likes += post.likes;
      return acc;
    },
    { likes: 0, comments: 0, shares: 0 }
  );
  const secret = await decryptSecret(config.secretCipher, config.secretIv);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(config.endpoint, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        secret,
        sheetName: config.sheetName,
        syncedAt: new Date().toISOString(),
        summary: {
          interactions: summary.likes + summary.comments + summary.shares,
          comments: summary.comments,
          shares: summary.shares,
          posts: posts.length,
        },
        posts: posts.map((post) => ({
          id: post.providerPostId,
          network: post.provider,
          page: post.channelName,
          date: post.publishedAt,
          content: post.message,
          likes: post.likes,
          comments: post.comments,
          shares: post.shares,
          reach: post.reach,
        })),
      }),
      signal: controller.signal,
    });
    const text = await response.text();
    let result: Record<string, unknown> = {};
    try {
      result = JSON.parse(text) as Record<string, unknown>;
    } catch {
      result = { ok: response.ok };
    }
    if (!response.ok || result.ok === false)
      return Response.json(
        {
          ok: false,
          error: String(
            result.error || `Google Apps Script trả về mã ${response.status}`
          ),
        },
        { status: 502 }
      );
    return Response.json({ ok: true, rows: posts.length });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error:
          error instanceof Error && error.name === "AbortError"
            ? "Google Apps Script phản hồi quá thời gian"
            : "Không thể kết nối Google Apps Script",
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
