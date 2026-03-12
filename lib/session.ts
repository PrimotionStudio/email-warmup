import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  authenticated: boolean;
}

const defaultSession: SessionData = {
  authenticated: false,
};

export async function getSession() {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, {
    password:
      process.env.SESSION_SECRET ||
      "default-dev-secret-change-in-production-min-32-chars!",
    cookieName: "admin_session",
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    },
  });
  return session;
}

export async function createSession() {
  const session = await getSession();
  session.authenticated = true;
  await session.save();
}

export async function destroySession() {
  const session = await getSession();
  session.destroy();
}
