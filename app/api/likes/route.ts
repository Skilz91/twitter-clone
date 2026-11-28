// app/api/likes/route.ts
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ likedIds: [] });
  }

  await makeSureDbIsReady();
  const likedTweets = await Tweet.find({ likedBy: user.userId }).select("_id").lean();
  const likedIds = likedTweets.map((t) => String(t._id));

  return Response.json({ likedIds });
}
