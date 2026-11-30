// app/api/profile/route.ts
import { NextRequest } from "next/server";
import { makeSureDbIsReady } from "@/lib/db";
import { User } from "@/models/User";
import { getAuthUser } from "@/lib/auth";

// GET /api/profile -> fetch logged-in user's profile details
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

  return Response.json({
    userId: String(user._id),
    username: user.username,
    displayName: user.displayName || user.username,
    avatarUrl: user.avatarUrl || "",
  });
}

// PATCH /api/profile -> update displayName and avatarUrl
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
