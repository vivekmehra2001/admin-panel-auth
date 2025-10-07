import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

export function signAccessToken(payload) {
  const expiresIn = Number(process.env.ACCESS_TOKEN_EXPIRES_IN) || 900;
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn });
}

export function signRefreshToken(payload) {
  const expiresIn = Number(process.env.REFRESH_TOKEN_EXPIRES_IN) || 604800;
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET);
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, ACCESS_SECRET);
  } catch (error) {
    return null;
  }
}

export function setAuthCookies(accessToken, refreshToken) {
  const isProd = process.env.NODE_ENV === "production";
  const cookieDomain = process.env.COOKIE_DOMAIN || undefined;
  const cookieStore = cookies();

  cookieStore.set("access_token", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: Number(process.env.ACCESS_TOKEN_EXPIRES_IN) || 900,
    domain: cookieDomain,
    path: "/",
  });

  cookieStore.set("refresh_token", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: Number(process.env.REFRESH_TOKEN_EXPIRES_IN) || 604800,
    domain: cookieDomain,
    path: "/",
  });
}

export function clearAuthCookies() {
  const cookieDomain = process.env.COOKIE_DOMAIN || undefined;
  const cookieStore = cookies();
  
  cookieStore.set("access_token", "", { maxAge: 0, path: "/", domain: cookieDomain });
  cookieStore.set("refresh_token", "", { maxAge: 0, path: "/", domain: cookieDomain });
}
