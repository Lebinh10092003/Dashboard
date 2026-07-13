import { getChatGPTUser } from "../chatgpt-auth";
import { getDb } from "../../db";
import { users } from "../../db/schema";

export async function requireApiUser() {
  const user = await getChatGPTUser();
  if (!user) return null;

  const db = await getDb();
  await db
    .insert(users)
    .values({ email: user.email, displayName: user.displayName })
    .onConflictDoUpdate({
      target: users.email,
      set: { displayName: user.displayName, lastSeenAt: new Date().toISOString() },
    });
  return user;
}

export function unauthorized() {
  return Response.json(
    { ok: false, error: "Vui lòng đăng nhập để tiếp tục" },
    { status: 401 }
  );
}
