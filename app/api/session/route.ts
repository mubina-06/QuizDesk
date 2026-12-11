import { NextResponse } from "next/server";
import { createTeacher, teacherByKey } from "@/lib/quiz";
import { COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

function withCookie(res: NextResponse, key: string) {
  res.cookies.set(COOKIE, key, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return res;
}

export async function POST(req: Request) {
  const f = await req.formData();
  const action = String(f.get("action") || "");
  const go = (path: string) => NextResponse.redirect(new URL(path, req.url), 303);
  if (action === "create") {
    const t = await createTeacher(String(f.get("name") || ""));
    return withCookie(go("/dashboard?welcome=1"), t.key);
  }
  if (action === "login") {
    const key = String(f.get("key") || "").trim();
    const t = await teacherByKey(key);
    if (!t) return go("/login?error=1");
    return withCookie(go("/dashboard"), t.key);
  }
  if (action === "logout") {
    const res = go("/");
    res.cookies.delete(COOKIE);
    return res;
  }
  return go("/");
}
