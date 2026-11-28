// app/api/tweets/route.ts
import { NextRequest } from "next/server";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";
import { getAuthUser } from "@/lib/auth";

// GET /api/tweets -> public list of all tweets, newest first
export async function GET() {
  await makeSureDbIsReady();
  const tweets = await Tweet.find({}).sort({ createdAt: -1 }).lean();

  const formattedTweets = tweets.map((t) => ({
    ...t,
    id: String(t._id),
    authorId: t.authorId ? String(t.authorId) : undefined,
  }));

  return Response.json(formattedTweets);
}

// POST /api/tweets -> protected: requires login
export async function POST(request: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ error: "You must be logged in to post" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const bodyData = await request.json();

  try {
    const tweet = await Tweet.create({
      title: bodyData.title,
      body: bodyData.body,
      tags: bodyData.tags && bodyData.tags.length > 0 ? bodyData.tags : ["general"],
      author: user.username,
      authorId: user.userId,
    });

    const formattedTweet = {
      ...tweet.toObject(),
      id: String(tweet._id),
      authorId: String(tweet.authorId),
    };

    return Response.json(formattedTweet, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create tweet";
    return Response.json({ error: message }, { status: 400 });
  }
}
