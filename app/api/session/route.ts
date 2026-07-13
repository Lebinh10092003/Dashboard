import { requireApiUser } from "../../lib/api-auth";

export async function GET() {
  const user = await requireApiUser();
  if (!user) return Response.json({ authenticated: false });
  return Response.json({ authenticated: true, user: { email: user.email, displayName: user.displayName } });
}
