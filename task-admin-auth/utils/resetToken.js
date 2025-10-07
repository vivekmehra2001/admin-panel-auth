import crypto from "crypto";
import { hash } from "bcryptjs";

export async function generateResetToken() {
  const token = crypto.randomBytes(32).toString("hex");
  const hashedToken = await hash(token, 12);
  return { token, hashedToken };
}
