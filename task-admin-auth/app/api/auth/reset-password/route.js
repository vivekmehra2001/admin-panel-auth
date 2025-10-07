import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/utils/hash";
import { z } from "zod";
import bcrypt from "bcryptjs";

const resetSchema = z.object({
  token: z.string().min(1, "Token is required"),
  email: z.string().email("Valid email is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(JSON.stringify({ 
        ok: false, 
        error: { message: "Invalid input data" } 
      }), { status: 400 });
    }

    const { token, email, newPassword } = parsed.data;
    

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.resetToken || !user.resetTokenExp) {
      return new Response(JSON.stringify({ 
        ok: false, 
        error: { message: "Invalid or expired reset token" } 
      }), { status: 400 });
    }

    if (user.resetTokenExp < new Date()) {

      await prisma.user.update({
        where: { email },
        data: { resetToken: null, resetTokenExp: null },
      });
      return new Response(JSON.stringify({ 
        ok: false, 
        error: { message: "Reset token has expired. Please request a new password reset." } 
      }), { status: 400 });
    }

    const tokenValid = await bcrypt.compare(token, user.resetToken);
    if (!tokenValid) {
      return new Response(JSON.stringify({ 
        ok: false, 
        error: { message: "Invalid reset token" } 
      }), { status: 400 });
    }


    const passwordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { email },
      data: { 
        passwordHash, 
        resetToken: null, 
        resetTokenExp: null 
      },
    });

    return new Response(JSON.stringify({ 
      ok: true,
      message: "Password has been reset successfully"
    }), { status: 200 });
  } catch (error) {
    console.error('Reset password error:', error);
    return new Response(JSON.stringify({ 
      ok: false, 
      error: { message: "Server error. Please try again later." } 
    }), { status: 500 });
  }
}