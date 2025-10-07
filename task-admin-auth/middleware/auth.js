import { verifyAccessToken } from "../utils/jwt";

export function authMiddleware(req) {
  const token = req.cookies.get("access_token")?.value;
  if (!token) throw new Error("Not authenticated");

  try {
    const payload = verifyAccessToken(token);
    return payload; // { userId, email, role }
  } catch (err) {
    throw new Error("Invalid or expired token");
  }
}

export function requireRole(user, allowedRoles) {
  if (!allowedRoles.includes(user.role)) throw new Error("Forbidden");
}
