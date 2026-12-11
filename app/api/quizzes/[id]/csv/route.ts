import { currentTeacher } from "@/lib/auth";
import { getQuiz, quizResults } from "@/lib/quiz";

export const dynamic = "force-dynamic";

const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const t = await currentTeacher();
  if (!t) return new Response("Not logged in", { status: 401 });
  const { id } = await ctx.params;
  const zz = await getQuiz(id, t.id);
  if (!zz) return new Response("Not found", { status: 404 });
  const r = await quizResults(zz);
  const head = ["Student", "Score", "Total", "Percent", "Submitted", ...zz.questions.map((_, i) => `Q${i + 1}`)];
  const lines = r.attempts.map((a) => [
    a.student_name, a.score, a.total, a.pct, a.created_at,
    ...zz.questions.map((x) => (a.answers[x.id] == null ? "" : a.answers[x.id] === x.correct ? "correct" : x.options[a.answers[x.id]!] ?? "")),
  ]);
  const csv = [head, ...lines].map((l) => l.map(cell).join(",")).join("\n");
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="quizdesk-${zz.slug}.csv"` },
  });
}
