import { verifyRefreshToken, signAccessToken } from "@/utils/jwt";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("refresh_token")?.value;
    if (!token) return new Response(JSON.stringify({ ok: false, error: { message: "No refresh token" } }), { status: 401 });

    let payload;
    try { payload = verifyRefreshToken(token); } catch { return new Response(JSON.stringify({ ok: false, error: { message: "Invalid refresh token" } }), { status: 401 }); }

    const newAccess = signAccessToken({ userId: payload.userId,name: payload.name, email: payload.email, role: payload.role });
    cookieStore.set("access_token", newAccess, { httpOnly: true, sameSite: "lax", maxAge: 900 });
    return new Response(JSON.stringify({ ok: true, user: { id: payload.userId,name: payload.name, email: payload.email, role: payload.role } }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ ok: false, error: { message: "Server error" } }), { status: 500 });
  }
}
