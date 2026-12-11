// Database layer: Neon Postgres in production (DATABASE_URL), embedded PGlite for local dev.
// No AI anywhere in this app: it only stores, serves and grades quizzes.

type Row = Record<string, any>;
type QueryFn = (text: string, params?: unknown[]) => Promise<Row[]>;

let queryFn: QueryFn | null = null;
let ready: Promise<void> | null = null;

async function getQuery(): Promise<QueryFn> {
  if (queryFn) return queryFn;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    queryFn = async (text, params = []) => (await sql.query(text, params as any[])) as Row[];
  } else {
    // Local development only: an embedded Postgres saved to ./.pglite
    const mod = "@electric-sql/pglite";
    const { PGlite } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ mod);
    const g = globalThis as any;
    g.__pglite ??= new PGlite("./.pglite");
    const db = g.__pglite;
    queryFn = async (text, params = []) => (await db.query(text, params)).rows as Row[];
  }
  return queryFn;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS teachers (
     id TEXT PRIMARY KEY,
     name TEXT NOT NULL,
     key TEXT UNIQUE NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS quizzes (
     id TEXT PRIMARY KEY,
     teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
     slug TEXT UNIQUE NOT NULL,
     title TEXT NOT NULL,
     subject TEXT NOT NULL DEFAULT '',
     description TEXT NOT NULL DEFAULT '',
     time_limit_minutes INTEGER,
     is_open BOOLEAN NOT NULL DEFAULT true,
     questions JSONB NOT NULL DEFAULT '[]'::jsonb,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS attempts (
     id TEXT PRIMARY KEY,
     quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
     student_name TEXT NOT NULL,
     answers JSONB NOT NULL,
     score INTEGER NOT NULL,
     total INTEGER NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS quizzes_teacher_idx ON quizzes(teacher_id)`,
  `CREATE INDEX IF NOT EXISTS attempts_quiz_idx ON attempts(quiz_id)`,
];

export async function q(text: string, params: unknown[] = []): Promise<Row[]> {
  const run = await getQuery();
  if (!ready) {
    ready = (async () => {
      for (const s of SCHEMA) await run(s);
      // A fixed demo workspace so reviewers can log in without signing up.
      const demoKey = process.env.DEMO_KEY || "volopay-demo";
      await run(
        `INSERT INTO teachers (id, name, key) VALUES ('t_demo', 'Demo Teacher', $1)
         ON CONFLICT (id) DO UPDATE SET key = EXCLUDED.key`,
        [demoKey]
      );
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  await ready;
  return run(text, params);
}
