// app/api/tweets/[id]/like/route.ts
import { NextRequest } from "next/server";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";
import { getAuthUser } from "@/lib/auth";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ error: "Login required to like tweets" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;

  try {
    const tweet = await Tweet.findById(id);
    if (!tweet) {
      return Response.json({ error: "Tweet not found" }, { status: 404 });
    }

    const alreadyLiked = tweet.likedBy.includes(user.userId);

    if (alreadyLiked) {
      tweet.likedBy = tweet.likedBy.filter((uid: string) => uid !== user.userId);
      tweet.reactions.likes = Math.max(0, (tweet.reactions?.likes || 1) - 1);
    } else {
      tweet.likedBy.push(user.userId);
      tweet.reactions.likes = (tweet.reactions?.likes || 0) + 1;
    }

    await tweet.save();
    return Response.json({ liked: !alreadyLiked, likes: tweet.reactions.likes });
  } catch {
    return Response.json({ error: "Invalid tweet ID" }, { status: 400 });
  }
}
