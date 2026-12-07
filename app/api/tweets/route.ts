// app/api/tweets/route.ts
import { NextRequest } from "next/server";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";
import { User } from "@/models/User";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  await makeSureDbIsReady();
  const tweets = await Tweet.find({}).sort({ createdAt: -1 }).lean();

  const users = await User.find({}).select("username displayName avatarUrl").lean();
  const userMap = new Map(
    users.map((u) => [
      String(u._id),
      {
        avatarUrl: u.avatarUrl || "",
        displayName: u.displayName || u.username,
      },
    ])
  );

  const formattedTweets = tweets.map((t) => {
    const authorIdStr = t.authorId ? String(t.authorId) : undefined;
    const authorProfile = authorIdStr ? userMap.get(authorIdStr) : undefined;

    return {
      ...t,
      id: String(t._id),
      authorId: authorIdStr,
      authorAvatar: authorProfile?.avatarUrl || "",
      authorDisplayName: authorProfile?.displayName || t.author || "Anonymous",
      comments: (t.comments || []).map((c: { _id: unknown; author: string; authorId: string; text: string }) => ({
        id: String(c._id),
        author: c.author,
        authorId: c.authorId,
        text: c.text,
      })),
    };
  });

  return Response.json(formattedTweets);
}

export async function POST(request: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ error: "You must be logged in to post" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const bodyData = await request.json();

  try {
    const dbUser = await User.findById(user.userId).select("displayName avatarUrl").lean();

    const tweet = await Tweet.create({
      title: bodyData.title,
      body: bodyData.body,
      imageUrl: bodyData.imageUrl ? bodyData.imageUrl.trim() : "",
      tags: bodyData.tags && bodyData.tags.length > 0 ? bodyData.tags : ["general"],
      author: user.username,
      authorId: user.userId,
    });

    const formattedTweet = {
      ...tweet.toObject(),
      id: String(tweet._id),
      authorId: String(tweet.authorId),
      authorAvatar: dbUser?.avatarUrl || "",
      authorDisplayName: dbUser?.displayName || user.username,
      comments: [],
    };

    return Response.json(formattedTweet, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create tweet";
    return Response.json({ error: message }, { status: 400 });
  }
}
