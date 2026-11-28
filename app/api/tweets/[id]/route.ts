// app/api/tweets/[id]/route.ts
import { NextRequest } from "next/server";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";
import { getAuthUser } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await makeSureDbIsReady();
  const { id } = await params;

  try {
    const tweet = await Tweet.findById(id).lean();
    if (!tweet) {
      return Response.json({ error: "Tweet not found" }, { status: 404 });
    }
    return Response.json({ ...tweet, id: String(tweet._id) });
  } catch {
    return Response.json({ error: "Invalid tweet ID" }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) {
    return Response.json({ error: "Login required" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;

  try {
    const tweet = await Tweet.findById(id);
    if (!tweet) {
      return Response.json({ error: "Tweet not found" }, { status: 404 });
    }

    // Owner check: only the creator can delete their tweet
    if (String(tweet.authorId) !== user.userId) {
      return Response.json({ error: "You can only delete your own tweets" }, { status: 403 });
    }

    await tweet.deleteOne();
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Invalid tweet ID" }, { status: 400 });
  }
}
