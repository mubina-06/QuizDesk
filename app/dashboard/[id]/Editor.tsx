"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Quiz, Question } from "@/lib/quiz";

const newQ = (): Question => ({
  id: "", text: "", options: ["", ""], correct: 0, explanation: "", marks: 1,
});

export default function Editor({ quiz }: { quiz: Quiz }) {
  const router = useRouter();
  const [z, setZ] = useState(quiz);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const set = (patch: Partial<Quiz>) => { setZ((s) => ({ ...s, ...patch })); setDirty(true); setMsg(null); };
  const setQ = (i: number, patch: Partial<Question>) =>
    set({ questions: z.questions.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const moveQ = (i: number, d: number) => {
    const qs = [...z.questions];
    const j = i + d;
    if (j < 0 || j >= qs.length) return;
    [qs[i], qs[j]] = [qs[j], qs[i]];
    set({ questions: qs });
  };

  async function save(extra?: Partial<Quiz>) {
    setSaving(true);
    setMsg(null);
    const body = { ...z, ...extra };
    const res = await fetch(`/api/quizzes/${z.id}`, {
      method: "PUT", headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: body.title, subject: body.subject, description: body.description,
        time_limit_minutes: body.time_limit_minutes, is_open: body.is_open, questions: body.questions,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg({ ok: false, text: data.error || "Could not save" }); return; }
    setZ(data.quiz);
    setDirty(false);
    setMsg({ ok: true, text: "Saved" });
    router.refresh();
  }

  async function remove() {
    if (!confirm("Delete this quiz and all its results?")) return;
    const res = await fetch(`/api/quizzes/${z.id}`, { method: "DELETE" });
    if (res.ok) router.push("/dashboard");
  }

  return (
    <section className="stack">
      <div className="sticky row">
        <h2 className="grow" style={{ margin: 0 }}>Edit quiz</h2>
        {msg && <span className={msg.ok ? "small muted" : "small err"}>{msg.text}</span>}
        <button className="btn ghost sm" disabled={saving} onClick={() => save({ is_open: !z.is_open })}>
          {z.is_open ? "Close submissions" : "Reopen submissions"}
        </button>
        <button className="btn sm" disabled={saving || !dirty} onClick={() => save()}>
          {saving ? "Saving…" : dirty ? "Save changes" : "All saved"}
        </button>
      </div>

      <div className="card stack">
        <div>
          <label className="lbl">Title</label>
          <input type="text" value={z.title} onChange={(e) => set({ title: e.target.value })} />
        </div>
        <div className="row">
          <div className="grow">
            <label className="lbl">Subject</label>
            <input type="text" value={z.subject} onChange={(e) => set({ subject: e.target.value })} />
          </div>
          <div style={{ width: 180 }}>
            <label className="lbl">Time limit (minutes)</label>
            <input type="number" min={0} value={z.time_limit_minutes ?? ""} placeholder="None"
              onChange={(e) => set({ time_limit_minutes: e.target.value ? Number(e.target.value) : null })} />
          </div>
        </div>
        <div>
          <label className="lbl">Instructions for students</label>
          <textarea value={z.description} onChange={(e) => set({ description: e.target.value })} />
        </div>
      </div>

      {z.questions.map((x, i) => (
        <div className="q stack" key={x.id || `new-${i}`}>
          <div className="row">
            <b className="grow">Question {i + 1}</b>
            <label className="small muted row" style={{ gap: 6 }}>
              Marks
              <input type="number" min={1} value={x.marks} style={{ width: 70 }}
                onChange={(e) => setQ(i, { marks: Math.max(1, Number(e.target.value) || 1) })} />
            </label>
            <button className="btn ghost sm" onClick={() => moveQ(i, -1)} disabled={i === 0} title="Move up">↑</button>
            <button className="btn ghost sm" onClick={() => moveQ(i, 1)} disabled={i === z.questions.length - 1} title="Move down">↓</button>
            <button className="btn danger sm" onClick={() => set({ questions: z.questions.filter((_, j) => j !== i) })}>Remove</button>
          </div>
          <textarea value={x.text} onChange={(e) => setQ(i, { text: e.target.value })} placeholder="Question text" />
          <div>
            <label className="lbl">Options (select the correct one)</label>
            {x.options.map((o, oi) => (
              <div className="row" key={oi} style={{ marginTop: 6, flexWrap: "nowrap" }}>
                <input type="radio" name={`c-${i}`} checked={x.correct === oi} onChange={() => setQ(i, { correct: oi })} />
                <input type="text" value={o} placeholder={`Option ${oi + 1}`}
                  onChange={(e) => setQ(i, { options: x.options.map((v, k) => (k === oi ? e.target.value : v)) })} />
                <button className="btn ghost sm" disabled={x.options.length <= 2} title="Remove option"
                  onClick={() => setQ(i, {
                    options: x.options.filter((_, k) => k !== oi),
                    correct: x.correct === oi ? 0 : x.correct > oi ? x.correct - 1 : x.correct,
                  })}>×</button>
              </div>
            ))}
            {x.options.length < 6 && (
              <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => setQ(i, { options: [...x.options, ""] })}>+ Option</button>
            )}
          </div>
          <div>
            <label className="lbl">Explanation (shown after submitting)</label>
            <textarea value={x.explanation} onChange={(e) => setQ(i, { explanation: e.target.value })} />
          </div>
        </div>
      ))}

      <div className="row">
        <button className="btn ghost" onClick={() => set({ questions: [...z.questions, newQ()] })}>+ Add question</button>
        <span className="grow" />
        <button className="btn danger sm" onClick={remove}>Delete quiz</button>
      </div>
    </section>
  );
}
