// app/api/auth/register/route.ts
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { makeSureDbIsReady } from "@/lib/db";
import { User } from "@/models/User";
import { setAuthCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  await makeSureDbIsReady();
  const { username, password } = await request.json();

  if (!username || !password || password.length < 4) {
    return Response.json(
      { error: "Username and password (min 4 characters) are required" },
      { status: 400 }
    );
  }

  // Check if the username is already taken
  const existingUser = await User.findOne({ username: username.trim() });
  if (existingUser) {
    return Response.json({ error: "Username already taken" }, { status: 409 });
  }

  // Hash the password before saving to MongoDB
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    username: username.trim(),
    passwordHash,
  });

  // Log the user in immediately by setting the httpOnly cookie
  const payload = { userId: String(user._id), username: user.username };
  await setAuthCookie(payload);

  return Response.json(payload, { status: 201 });
}
