// lib/auth.ts
import { cookies } from "next/headers";
import { COOKIE_NAME, TOKEN_MAX_AGE, signToken, verifyToken, TokenPayload } from "./jwt";

// Read the cookie on the server and return the logged-in user (or null)
export async function getAuthUser(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

// Set the httpOnly login cookie on a response
export async function setAuthCookie(payload: TokenPayload) {
  const token = signToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: TOKEN_MAX_AGE,
    path: "/",
  });
}

// Clear the login cookie on logout
export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
