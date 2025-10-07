import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/utils/hash";
import { z } from "zod";
import { signAccessToken, signRefreshToken, setAuthCookies } from "@/utils/jwt";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return new Response(JSON.stringify({ ok: false, error: parsed.error.flatten() }), { status: 400 });

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) return new Response(JSON.stringify({ ok: false, error: { message: "Invalid credentials" } }), { status: 401 });

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return new Response(JSON.stringify({ ok: false, error: { message: "Invalid credentials" } }), { status: 401 });

    const payload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

  
    setAuthCookies(accessToken, refreshToken);

    return new Response(JSON.stringify({ ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ ok: false, error: { message: "Server error" } }), { status: 500 });
  }
}
