// app/api/tweets/[id]/comment/route.ts
import { NextRequest } from "next/server";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";
import { getAuthUser } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ error: "Login required to comment" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;
  const { text } = await request.json();

  if (!text || !text.trim()) {
    return Response.json({ error: "Comment cannot be empty" }, { status: 400 });
  }

  const tweet = await Tweet.findById(id);
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  tweet.comments.push({
    author: user.username,
    authorId: user.userId,
    text: text.trim(),
  });

  await tweet.save();

  const formattedComments = tweet.comments.map((c: { _id: unknown; author: string; authorId: string; text: string }) => ({
    id: String(c._id),
    author: c.author,
    authorId: c.authorId,
    text: c.text,
  }));

  return Response.json({ comments: formattedComments }, { status: 201 });
}
