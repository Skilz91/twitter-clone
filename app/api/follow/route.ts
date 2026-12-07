// app/api/follow/route.ts
import { NextRequest } from "next/server";
import { makeSureDbIsReady } from "@/lib/db";
import { User } from "@/models/User";
import { getAuthUser } from "@/lib/auth";

// GET /api/follow -> returns list of handles/IDs the logged-in user follows + real registered users
export async function GET() {
  await makeSureDbIsReady();
  const authUser = await getAuthUser();

  const allUsers = await User.find({})
    .select("username displayName avatarUrl")
    .limit(10)
    .lean();

  const suggestions = allUsers
    .filter((u) => !authUser || String(u._id) !== authUser.userId)
    .map((u) => ({
      id: String(u._id),
      name: u.displayName || u.username,
      handle: "@" + u.username,
      avatarUrl: u.avatarUrl || "",
    }));

  if (!authUser) {
    return Response.json({ following: [], users: suggestions });
  }

  const currentUser = await User.findById(authUser.userId).select("following").lean();
  return Response.json({
    following: currentUser?.following || [],
    users: suggestions,
  });
}

// POST /api/follow -> toggle following a target handle
export async function POST(request: NextRequest) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Login required to follow" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { targetHandle } = await request.json();

  const currentUser = await User.findById(authUser.userId);
  if (!currentUser) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const alreadyFollowing = currentUser.following.includes(targetHandle);
  if (alreadyFollowing) {
    currentUser.following = currentUser.following.filter((h: string) => h !== targetHandle);
  } else {
    currentUser.following.push(targetHandle);
  }

  await currentUser.save();
  return Response.json({ following: currentUser.following });
}
