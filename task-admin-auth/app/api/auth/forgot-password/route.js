import { prisma } from "@/lib/prisma";
import { generateResetToken } from "@/utils/resetToken";
import { emailTemplates } from "@/utils/emailTemplates";
import { z } from "zod";
import nodemailer from "nodemailer";

const forgotSchema = z.object({
  email: z.string().email(),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(JSON.stringify({
        ok: false,
        error: { message: "Invalid email address" }
      }), { status: 400 });
    }

    const { email } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return new Response(JSON.stringify({ ok: true }));
    }

    const { token, hashedToken } = await generateResetToken();
    const expiry = new Date(Date.now() + 3600 * 1000); // 1 hour

    await prisma.user.update({
      where: { email },
      data: { resetToken: hashedToken, resetTokenExp: expiry },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/reset?token=${token}&email=${encodeURIComponent(email)}`;

  
    const testAccount = await nodemailer.createTestAccount();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false, 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


    const emailTemplate = emailTemplates.passwordReset(
      resetUrl,
      process.env.APP_NAME || "Task Admin Panel"
    );

    const info = await transporter.sendMail({
      from: `"Task Admin Panel" <noreply@example.com>`,
      to: email,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      text: emailTemplate.text,
    });


    console.log("📧 Preview URL:", nodemailer.getTestMessageUrl(info));

    return new Response(JSON.stringify({
      ok: true,
      message: "Password reset instructions have been generated.",
      previewUrl: nodemailer.getTestMessageUrl(info), // return preview link
    }));
  } catch (error) {
    console.error("Forgot password error:", error);
    return new Response(JSON.stringify({
      ok: false,
      error: { message: "Server error. Please try again later." }
    }), { status: 500 });
  }
}
