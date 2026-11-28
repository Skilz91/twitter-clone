// app/api/auth/me/route.ts
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  const user = await getAuthUser();
  return Response.json({ user });
}
