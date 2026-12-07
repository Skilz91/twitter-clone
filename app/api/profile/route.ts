// app/api/profile/route.ts
import { NextRequest } from "next/server";
import { makeSureDbIsReady } from "@/lib/db";
import { User } from "@/models/User";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Not logged in" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const user = await User.findById(authUser.userId).select("-passwordHash").lean();

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  // Find all users whose "following" list includes "@username"
  const myHandle = "@" + user.username;
  const followerDocs = await User.find({ following: myHandle })
    .select("username displayName")
    .lean();

  const followers = followerDocs.map((f) => ({
    username: f.username,
    displayName: f.displayName || f.username,
  }));

  return Response.json({
    userId: String(user._id),
    username: user.username,
    displayName: user.displayName || user.username,
    avatarUrl: user.avatarUrl || "",
    followingCount: (user.following || []).length,
    followers,
  });
}

export async function PATCH(request: NextRequest) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "Not logged in" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { displayName, avatarUrl } = await request.json();

  const updatedUser = await User.findByIdAndUpdate(
    authUser.userId,
    {
      displayName: displayName?.trim() || authUser.username,
      avatarUrl: avatarUrl?.trim() || "",
    },
    { new: true }
  ).select("-passwordHash");

  return Response.json({
    userId: String(updatedUser._id),
    username: updatedUser.username,
    displayName: updatedUser.displayName,
    avatarUrl: updatedUser.avatarUrl,
  });
}
