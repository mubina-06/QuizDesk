import { getQuizBySlug, submitAttempt } from "@/lib/quiz";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const zz = await getQuizBySlug(slug);
  if (!zz) return Response.json({ error: "Quiz not found" }, { status: 404 });
  if (!zz.is_open) return Response.json({ error: "This quiz is closed." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  if (!name) return Response.json({ error: "Please enter your name." }, { status: 400 });
  const answers: Record<string, number | null> = {};
  for (const x of zz.questions) {
    const v = body.answers?.[x.id];
    answers[x.id] = Number.isInteger(v) && v >= 0 && v < x.options.length ? v : null;
  }
  const result = await submitAttempt(zz, name, answers);
  return Response.json(result);
}
