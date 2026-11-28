// app/api/auth/login/route.ts
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { makeSureDbIsReady } from "@/lib/db";
import { User } from "@/models/User";
import { setAuthCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  await makeSureDbIsReady();
  const { username, password } = await request.json();

  if (!username || !password) {
    return Response.json({ error: "Username and password required" }, { status: 400 });
  }

  // Find the user by username
  const user = await User.findOne({ username: username.trim() });
  if (!user) {
    return Response.json({ error: "Invalid username or password" }, { status: 401 });
  }

  // Compare the typed password against the stored bcrypt hash
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return Response.json({ error: "Invalid username or password" }, { status: 401 });
  }

  // Set the httpOnly login cookie
  const payload = { userId: String(user._id), username: user.username };
  await setAuthCookie(payload);

  return Response.json(payload);
}
