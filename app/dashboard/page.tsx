import Nav from "@/components/Nav";
import Copy from "@/components/Copy";
import { currentTeacher, baseUrl } from "@/lib/auth";
import { listQuizzes } from "@/lib/quiz";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const t = await currentTeacher();
  if (!t) redirect("/login");
  const sp = await searchParams;
  const base = await baseUrl();
  const quizzes = await listQuizzes(t.id);
  const mcpUrl = `${base}/mcp/${t.key}`;

  return (
    <>
      <Nav teacherName={t.name} />
      <main className="wrap stack" style={{ paddingBottom: 40 }}>
        {sp.welcome && (
          <div className="notice">
            Workspace created. Save your key somewhere safe; it is your login: <code>{t.key}</code>
          </div>
        )}

        <details className="card" open={quizzes.length === 0}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>Connect QuizDesk to Claude</summary>
          <div className="stack" style={{ marginTop: 12 }}>
            <p className="small muted">This link is private to your workspace. Anyone with it can create quizzes for you.</p>
            <Copy text={mcpUrl} label="Copy MCP link" />
            <ol className="small">
              <li>In Claude, open <b>Settings → Connectors</b> and choose <b>Add custom connector</b>.</li>
              <li>Name it <b>QuizDesk</b>, paste the link above as the server URL, and click <b>Add</b>.</li>
              <li>In a new chat, open the tools menu and make sure QuizDesk is on.</li>
              <li>Try: <i>&ldquo;Make a 5-question quiz on fractions for Class 6 in QuizDesk, 10 minute limit.&rdquo;</i></li>
            </ol>
            <p className="small muted">Your login key: <code>{t.key}</code></p>
          </div>
        </details>

        <div className="row">
          <h2 className="grow" style={{ margin: 0 }}>Your quizzes</h2>
          <span className="muted small">{quizzes.length} total</span>
        </div>

        {quizzes.length === 0 ? (
          <div className="card muted">No quizzes yet. Ask Claude to make one; it will show up here.</div>
        ) : (
          <div className="grid">
            {quizzes.map((zz) => (
              <Link key={zz.id} href={`/dashboard/${zz.id}`} className="card" style={{ textDecoration: "none", color: "inherit" }}>
                <div className="row" style={{ marginBottom: 6 }}>
                  <span className={zz.is_open ? "pill" : "pill off"}>{zz.is_open ? "Open" : "Closed"}</span>
                  {zz.subject && <span className="small muted">{zz.subject}</span>}
                </div>
                <h3>{zz.title}</h3>
                <div className="small muted">
                  {zz.questions.length} questions · {zz.attempt_count} attempts
                  {zz.avg_pct !== null && <> · avg {zz.avg_pct}%</>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
