import { currentTeacher } from "@/lib/auth";
import { updateQuiz, deleteQuiz } from "@/lib/quiz";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const t = await currentTeacher();
  if (!t) return Response.json({ error: "Not logged in" }, { status: 401 });
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const quiz = await updateQuiz(id, t.id, body);
    if (!quiz) return Response.json({ error: "Quiz not found" }, { status: 404 });
    return Response.json({ quiz });
  } catch (e: any) {
    return Response.json({ error: e.message || "Invalid quiz" }, { status: 400 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const t = await currentTeacher();
  if (!t) return Response.json({ error: "Not logged in" }, { status: 401 });
  const { id } = await ctx.params;
  const ok = await deleteQuiz(id, t.id);
  return Response.json({ ok }, { status: ok ? 200 : 404 });
}
