"use client";
import { useEffect, useRef, useState } from "react";

type PubQ = { id: string; text: string; options: string[]; marks: number };
type PubQuiz = {
  slug: string; title: string; subject: string; description: string;
  time_limit_minutes: number | null; is_open: boolean; questions: PubQ[];
};
type Review = { id: string; text: string; options: string[]; chosen: number | null; correct: number; ok: boolean; explanation: string };
type Result = { score: number; total: number; review: Review[] };

export default function Take({ quiz }: { quiz: PubQuiz }) {
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  async function submit() {
    if (busy || result) return;
    setBusy(true);
    setErr("");
    const res = await fetch(`/api/q/${quiz.slug}`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, answers: answersRef.current }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) { setErr(data.error || "Could not submit"); return; }
    setResult(data);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    if (!started || !quiz.time_limit_minutes || result) return;
    const end = Date.now() + quiz.time_limit_minutes * 60_000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(t); submit(); }
    }, 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  if (!quiz.is_open && !result) {
    return (
      <div className="card stack">
        <h1>{quiz.title}</h1>
        <p className="muted">This quiz is closed. Ask your teacher if you think this is a mistake.</p>
      </div>
    );
  }

  if (result) {
    const pct = result.total ? Math.round((result.score * 100) / result.total) : 0;
    return (
      <div className="stack">
        <div className="card stack" style={{ textAlign: "center" }}>
          <div className="muted">{quiz.title}</div>
          <h1 style={{ fontSize: 46, margin: 0 }}>{result.score}/{result.total}</h1>
          <div className="muted">{pct}% · well done, {name.split(" ")[0]}! Your teacher can see this result.</div>
        </div>
        {result.review.map((r, i) => (
          <div className="q" key={r.id}>
            <b>{i + 1}. {r.text}</b>
            {r.options.map((o, oi) => (
              <div key={oi} className={`opt ${oi === r.correct ? "right" : oi === r.chosen ? "wrong" : ""}`}>
                <span>{oi === r.correct ? "✓" : oi === r.chosen ? "✗" : "○"}</span> {o}
              </div>
            ))}
            {r.chosen === null && <p className="small err">Not answered</p>}
            {r.explanation && <p className="small muted" style={{ marginBottom: 0 }}>{r.explanation}</p>}
          </div>
        ))}
      </div>
    );
  }

  if (!started) {
    return (
      <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (name.trim()) setStarted(true); }}>
        {quiz.subject && <span className="pill">{quiz.subject}</span>}
        <h1>{quiz.title}</h1>
        {quiz.description && <p style={{ whiteSpace: "pre-wrap" }}>{quiz.description}</p>}
        <p className="muted small">
          {quiz.questions.length} questions
          {quiz.time_limit_minutes ? ` · ${quiz.time_limit_minutes} minute time limit` : " · no time limit"}
        </p>
        <div>
          <label className="lbl">Your name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name and roll number" required autoFocus />
        </div>
        <button className="btn" style={{ alignSelf: "flex-start" }}>Start quiz</button>
      </form>
    );
  }

  const answered = Object.keys(answers).length;
  return (
    <div className="stack">
      <div className="sticky row">
        <b className="grow">{quiz.title}</b>
        <span className="small muted">{answered}/{quiz.questions.length} answered</span>
        {left !== null && (
          <span className="pill" style={left < 60 ? { background: "var(--bad-bg)", color: "var(--bad)" } : undefined}>
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
        )}
      </div>
      {quiz.questions.map((x, i) => (
        <div className="q" key={x.id}>
          <div className="row"><b className="grow">{i + 1}. {x.text}</b>{x.marks > 1 && <span className="small muted">{x.marks} marks</span>}</div>
          {x.options.map((o, oi) => (
            <label key={oi} className={`opt ${answers[x.id] === oi ? "sel" : ""}`}>
              <input type="radio" name={x.id} checked={answers[x.id] === oi} onChange={() => setAnswers({ ...answers, [x.id]: oi })} />
              {o}
            </label>
          ))}
        </div>
      ))}
      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={busy}
        onClick={() => {
          if (answered < quiz.questions.length && !confirm(`You answered ${answered} of ${quiz.questions.length}. Submit anyway?`)) return;
          submit();
        }}>
        {busy ? "Submitting…" : "Submit answers"}
      </button>
    </div>
  );
}
