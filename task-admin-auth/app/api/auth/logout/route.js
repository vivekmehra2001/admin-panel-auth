import { clearAuthCookies } from "@/utils/jwt";

export async function POST(req, res) {
  clearAuthCookies(res);
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
}
