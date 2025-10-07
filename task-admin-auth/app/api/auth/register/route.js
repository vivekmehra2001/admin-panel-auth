import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/utils/hash";
import { z } from "zod";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
  role: z.enum(['USER', 'MANAGER', 'ADMIN']).default('USER'),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) return new Response(JSON.stringify({ ok: false, error: parsed.error.flatten() }), { status: 400 });

    const { email, password, name, role } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return new Response(JSON.stringify({ ok: false, error: { message: "Email already in use" } }), { status: 409 });

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: { email, passwordHash, name, role },
      select: { id: true, email: true, name: true, role: true },
    });

    return new Response(JSON.stringify({ ok: true, user }), { status: 201 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ ok: false, error: { message: "Server error" } }), { status: 500 });
  }
}
