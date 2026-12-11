import { randomBytes } from "crypto";
import { q } from "./db";

export type Question = {
  id: string;
  text: string;
  options: string[];
  correct: number; // index into options
  explanation: string;
  marks: number;
};

export type Quiz = {
  id: string;
  teacher_id: string;
  slug: string;
  title: string;
  subject: string;
  description: string;
  time_limit_minutes: number | null;
  is_open: boolean;
  questions: Question[];
  created_at: string;
  updated_at: string;
};

export type Teacher = { id: string; name: string; key: string };

const ALPHA = "abcdefghijkmnpqrstuvwxyz23456789";
export function rid(len = 8) {
  const b = randomBytes(len);
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHA[b[i] % ALPHA.length];
  return s;
}

export type QuestionInput = {
  text: string;
  options: string[];
  correct: number;
  explanation?: string;
  marks?: number;
};

export function cleanQuestions(input: QuestionInput[]): Question[] {
  return input.map((x) => {
    const options = (x.options || []).map((o) => String(o).trim()).filter(Boolean);
    if (!String(x.text || "").trim()) throw new Error("Every question needs text.");
    if (options.length < 2) throw new Error(`Question "${x.text}" needs at least 2 options.`);
    const correct = Number(x.correct);
    if (!Number.isInteger(correct) || correct < 0 || correct >= options.length)
      throw new Error(`Question "${x.text}" has correct=${x.correct}, but it must be an option index from 0 to ${options.length - 1}.`);
    return {
      id: rid(6),
      text: String(x.text).trim(),
      options,
      correct,
      explanation: String(x.explanation || "").trim(),
      marks: Math.max(1, Math.round(Number(x.marks) || 1)),
    };
  });
}

function rowToQuiz(r: any): Quiz {
  return {
    ...r,
    questions: typeof r.questions === "string" ? JSON.parse(r.questions) : r.questions,
    created_at: new Date(r.created_at).toISOString(),
    updated_at: new Date(r.updated_at).toISOString(),
  };
}

// ---------- teachers ----------
export async function createTeacher(name: string): Promise<Teacher> {
  const t = { id: "t_" + rid(10), name: name.trim() || "Teacher", key: "qd_" + rid(24) };
  await q(`INSERT INTO teachers (id, name, key) VALUES ($1,$2,$3)`, [t.id, t.name, t.key]);
  return t;
}

export async function teacherByKey(key: string | undefined | null): Promise<Teacher | null> {
  if (!key) return null;
  const rows = await q(`SELECT id, name, key FROM teachers WHERE key = $1`, [key]);
  return (rows[0] as Teacher) || null;
}

// ---------- quizzes ----------
export async function createQuiz(teacherId: string, d: {
  title: string; subject?: string; description?: string; time_limit_minutes?: number | null; questions: QuestionInput[];
}): Promise<Quiz> {
  const questions = cleanQuestions(d.questions);
  const id = "qz_" + rid(10);
  const slug = rid(7);
  const rows = await q(
    `INSERT INTO quizzes (id, teacher_id, slug, title, subject, description, time_limit_minutes, questions)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb) RETURNING *`,
    [id, teacherId, slug, d.title.trim(), (d.subject || "").trim(), (d.description || "").trim(),
     d.time_limit_minutes ? Math.round(d.time_limit_minutes) : null, JSON.stringify(questions)]
  );
  return rowToQuiz(rows[0]);
}

export async function listQuizzes(teacherId: string) {
  const rows = await q(
    `SELECT z.*, (SELECT count(*) FROM attempts a WHERE a.quiz_id = z.id)::int AS attempt_count,
            (SELECT round(avg(a.score * 100.0 / NULLIF(a.total,0)))::int FROM attempts a WHERE a.quiz_id = z.id) AS avg_pct
     FROM quizzes z WHERE teacher_id = $1 ORDER BY created_at DESC`,
    [teacherId]
  );
  return rows.map((r) => ({ ...rowToQuiz(r), attempt_count: r.attempt_count as number, avg_pct: r.avg_pct as number | null }));
}

export async function getQuiz(id: string, teacherId?: string): Promise<Quiz | null> {
  const rows = teacherId
    ? await q(`SELECT * FROM quizzes WHERE id = $1 AND teacher_id = $2`, [id, teacherId])
    : await q(`SELECT * FROM quizzes WHERE id = $1`, [id]);
  return rows[0] ? rowToQuiz(rows[0]) : null;
}

export async function getQuizBySlug(slug: string): Promise<Quiz | null> {
  const rows = await q(`SELECT * FROM quizzes WHERE slug = $1`, [slug]);
  return rows[0] ? rowToQuiz(rows[0]) : null;
}

export async function updateQuiz(id: string, teacherId: string, patch: {
  title?: string; subject?: string; description?: string; time_limit_minutes?: number | null;
  is_open?: boolean; questions?: Question[];
}): Promise<Quiz | null> {
  const cur = await getQuiz(id, teacherId);
  if (!cur) return null;
  const next = { ...cur };
  if (patch.title !== undefined) next.title = String(patch.title).trim() || cur.title;
  if (patch.subject !== undefined) next.subject = String(patch.subject).trim();
  if (patch.description !== undefined) next.description = String(patch.description).trim();
  if (patch.time_limit_minutes !== undefined)
    next.time_limit_minutes = patch.time_limit_minutes ? Math.round(Number(patch.time_limit_minutes)) : null;
  if (patch.is_open !== undefined) next.is_open = !!patch.is_open;
  if (patch.questions !== undefined) {
    // keep existing ids where given, so results stay linked to questions
    const cleaned = cleanQuestions(patch.questions);
    next.questions = cleaned.map((c, i) => ({ ...c, id: (patch.questions![i] as any).id || c.id }));
  }
  const rows = await q(
    `UPDATE quizzes SET title=$3, subject=$4, description=$5, time_limit_minutes=$6, is_open=$7,
       questions=$8::jsonb, updated_at=now() WHERE id=$1 AND teacher_id=$2 RETURNING *`,
    [id, teacherId, next.title, next.subject, next.description, next.time_limit_minutes, next.is_open,
     JSON.stringify(next.questions)]
  );
  return rowToQuiz(rows[0]);
}

export async function deleteQuiz(id: string, teacherId: string) {
  const rows = await q(`DELETE FROM quizzes WHERE id=$1 AND teacher_id=$2 RETURNING id`, [id, teacherId]);
  return rows.length > 0;
}

// ---------- attempts ----------
export function publicQuiz(z: Quiz) {
  // what students see: never the answers
  return {
    slug: z.slug, title: z.title, subject: z.subject, description: z.description,
    time_limit_minutes: z.time_limit_minutes, is_open: z.is_open,
    questions: z.questions.map((x) => ({ id: x.id, text: x.text, options: x.options, marks: x.marks })),
  };
}

export async function submitAttempt(z: Quiz, studentName: string, answers: Record<string, number | null>) {
  let score = 0, total = 0;
  const review = z.questions.map((x) => {
    const chosen = answers[x.id];
    const ok = chosen === x.correct;
    total += x.marks;
    if (ok) score += x.marks;
    return { id: x.id, text: x.text, options: x.options, chosen: chosen ?? null, correct: x.correct, ok, explanation: x.explanation };
  });
  const id = "at_" + rid(10);
  await q(
    `INSERT INTO attempts (id, quiz_id, student_name, answers, score, total) VALUES ($1,$2,$3,$4::jsonb,$5,$6)`,
    [id, z.id, studentName.trim().slice(0, 80) || "Anonymous", JSON.stringify(answers), score, total]
  );
  return { id, score, total, review };
}

export async function quizResults(z: Quiz) {
  const rows = await q(
    `SELECT id, student_name, answers, score, total, created_at FROM attempts WHERE quiz_id=$1 ORDER BY created_at DESC`,
    [z.id]
  );
  const attempts = rows.map((r) => ({
    id: r.id as string,
    student_name: r.student_name as string,
    answers: (typeof r.answers === "string" ? JSON.parse(r.answers) : r.answers) as Record<string, number | null>,
    score: r.score as number,
    total: r.total as number,
    pct: r.total ? Math.round((r.score * 100) / r.total) : 0,
    created_at: new Date(r.created_at).toISOString(),
  }));
  const per_question = z.questions.map((x, i) => {
    const answered = attempts.filter((a) => a.answers[x.id] !== undefined && a.answers[x.id] !== null);
    const correct = attempts.filter((a) => a.answers[x.id] === x.correct).length;
    const counts = x.options.map((_, oi) => attempts.filter((a) => a.answers[x.id] === oi).length);
    return {
      number: i + 1, id: x.id, text: x.text, correct_option: x.options[x.correct],
      attempts: attempts.length, answered: answered.length, correct,
      pct_correct: attempts.length ? Math.round((correct * 100) / attempts.length) : null,
      option_counts: x.options.map((o, oi) => ({ option: o, count: counts[oi] })),
    };
  });
  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.pct, 0) / attempts.length) : null;
  return { attempt_count: attempts.length, average_pct: avg, attempts, per_question };
}
