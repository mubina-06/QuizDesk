import Nav from "@/components/Nav";
import Copy from "@/components/Copy";
import Editor from "./Editor";
import { currentTeacher, baseUrl } from "@/lib/auth";
import { getQuiz, quizResults } from "@/lib/quiz";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const t = await currentTeacher();
  if (!t) redirect("/login");
  const { id } = await params;
  const zz = await getQuiz(id, t.id);
  if (!zz) notFound();
  const r = await quizResults(zz);
  const base = await baseUrl();

  return (
    <>
      <Nav teacherName={t.name} />
      <main className="wrap stack" style={{ paddingBottom: 60 }}>
        <div className="card stack">
          <div className="row">
            <b className="grow">Student link</b>
            <a className="small" href={`/q/${zz.slug}`} target="_blank">Open as a student ↗</a>
          </div>
          <Copy text={`${base}/q/${zz.slug}`} label="Copy link" />
        </div>

        <section className="card stack">
          <div className="row">
            <h2 className="grow" style={{ margin: 0 }}>Results</h2>
            <span className="muted small">
              {r.attempt_count} attempts{r.average_pct !== null && <> · class average {r.average_pct}%</>}
            </span>
            {r.attempt_count > 0 && <a className="btn ghost sm" href={`/api/quizzes/${zz.id}/csv`}>Download CSV</a>}
          </div>
          {r.attempt_count === 0 ? (
            <p className="muted small">No attempts yet. Share the student link with your class.</p>
          ) : (
            <>
              <table>
                <thead><tr><th>#</th><th>Question</th><th>Got it right</th><th style={{ width: 140 }}></th></tr></thead>
                <tbody>
                  {r.per_question.map((p) => (
                    <tr key={p.id}>
                      <td>{p.number}</td>
                      <td>{p.text}</td>
                      <td>{p.correct}/{p.attempts} ({p.pct_correct}%)</td>
                      <td><div className="bar"><i style={{ width: `${p.pct_correct ?? 0}%`, background: (p.pct_correct ?? 0) < 50 ? "var(--bad)" : undefined }} /></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table>
                <thead><tr><th>Student</th><th>Score</th><th>Submitted</th></tr></thead>
                <tbody>
                  {r.attempts.map((a) => (
                    <tr key={a.id}>
                      <td>{a.student_name}</td>
                      <td>{a.score}/{a.total} ({a.pct}%)</td>
                      <td className="small muted">{new Date(a.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>

        <Editor quiz={zz} />
      </main>
    </>
  );
}
