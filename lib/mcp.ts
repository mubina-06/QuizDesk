import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  Teacher, createQuiz, listQuizzes, getQuiz, updateQuiz, quizResults, cleanQuestions, Question,
} from "./quiz";

const questionSchema = z.object({
  text: z.string().describe("The question text"),
  options: z.array(z.string()).min(2).max(6).describe("Answer choices, 2 to 6"),
  correct: z.number().int().describe("0-based index of the correct option in `options`"),
  explanation: z.string().optional().describe("Short explanation shown to the student after submitting"),
  marks: z.number().int().min(1).optional().describe("Marks for this question (default 1)"),
});

const ok = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] });
const fail = (msg: string) => ({ content: [{ type: "text" as const, text: msg }], isError: true });

export function buildServer(teacher: Teacher, baseUrl: string) {
  const server = new McpServer(
    { name: "quizdesk", version: "1.0.0" },
    {
      instructions:
        `QuizDesk hosts multiple-choice quizzes for ${teacher.name}. You write the questions; QuizDesk saves them, ` +
        `gives a public link students open on any phone, grades each attempt, and stores results. ` +
        `After creating or changing a quiz, always give the teacher both the student link and the edit link. ` +
        `Use get_results to analyse how a class did and suggest what to re-teach.`,
    }
  );

  const links = (zz: { id: string; slug: string }) => ({
    student_link: `${baseUrl}/q/${zz.slug}`,
    edit_link: `${baseUrl}/dashboard/${zz.id}`,
  });

  server.registerTool(
    "create_quiz",
    {
      title: "Create quiz",
      description:
        "Create a new multiple-choice quiz and publish it. Returns a student link to share with the class and an edit link for the teacher.",
      inputSchema: {
        title: z.string().describe("Quiz title, e.g. 'Class 8 Science: Light'"),
        subject: z.string().optional().describe("Subject or topic"),
        description: z.string().optional().describe("Instructions shown to students before they start"),
        time_limit_minutes: z.number().int().min(1).max(300).optional().describe("Optional time limit"),
        questions: z.array(questionSchema).min(1).max(100),
      },
    },
    async (args) => {
      try {
        const zz = await createQuiz(teacher.id, args);
        return ok({ quiz_id: zz.id, title: zz.title, question_count: zz.questions.length, ...links(zz) });
      } catch (e: any) {
        return fail(e.message);
      }
    }
  );

  server.registerTool(
    "list_quizzes",
    {
      title: "List quizzes",
      description: "List this teacher's quizzes with links, number of attempts and average score.",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => {
      const all = await listQuizzes(teacher.id);
      return ok(all.map((zz) => ({
        quiz_id: zz.id, title: zz.title, subject: zz.subject, questions: zz.questions.length,
        is_open: zz.is_open, attempts: zz.attempt_count, average_pct: zz.avg_pct, ...links(zz),
      })));
    }
  );

  server.registerTool(
    "get_quiz",
    {
      title: "Get quiz",
      description: "Get a quiz with all its questions, options and correct answers (as the teacher currently has it, including manual edits).",
      inputSchema: { quiz_id: z.string() },
      annotations: { readOnlyHint: true },
    },
    async ({ quiz_id }) => {
      const zz = await getQuiz(quiz_id, teacher.id);
      if (!zz) return fail("No quiz with that id in this workspace. Use list_quizzes.");
      return ok({ ...zz, ...links(zz) });
    }
  );

  server.registerTool(
    "update_quiz",
    {
      title: "Update quiz",
      description:
        "Change a quiz's details, open or close it for students, add questions, or replace all questions. Only the fields you pass are changed.",
      inputSchema: {
        quiz_id: z.string(),
        title: z.string().optional(),
        subject: z.string().optional(),
        description: z.string().optional(),
        time_limit_minutes: z.number().int().min(0).max(300).optional().describe("0 removes the time limit"),
        is_open: z.boolean().optional().describe("false stops new submissions"),
        add_questions: z.array(questionSchema).optional().describe("Questions appended to the end"),
        replace_questions: z.array(questionSchema).optional().describe("Replaces every question (results on old questions are lost)"),
      },
    },
    async (a) => {
      try {
        const cur = await getQuiz(a.quiz_id, teacher.id);
        if (!cur) return fail("No quiz with that id in this workspace. Use list_quizzes.");
        let questions: Question[] | undefined;
        if (a.replace_questions) questions = cleanQuestions(a.replace_questions);
        if (a.add_questions) questions = [...(questions ?? cur.questions), ...cleanQuestions(a.add_questions)];
        const zz = await updateQuiz(a.quiz_id, teacher.id, {
          title: a.title, subject: a.subject, description: a.description,
          time_limit_minutes: a.time_limit_minutes, is_open: a.is_open, questions,
        });
        return ok({ quiz_id: zz!.id, title: zz!.title, question_count: zz!.questions.length, is_open: zz!.is_open, ...links(zz!) });
      } catch (e: any) {
        return fail(e.message);
      }
    }
  );

  server.registerTool(
    "get_results",
    {
      title: "Get results",
      description:
        "Get a quiz's results: every student's score, the class average, and for each question how many got it right and which wrong options they picked. Use it to find weak topics.",
      inputSchema: { quiz_id: z.string() },
      annotations: { readOnlyHint: true },
    },
    async ({ quiz_id }) => {
      const zz = await getQuiz(quiz_id, teacher.id);
      if (!zz) return fail("No quiz with that id in this workspace. Use list_quizzes.");
      const r = await quizResults(zz);
      return ok({
        title: zz.title, ...links(zz), attempt_count: r.attempt_count, average_pct: r.average_pct,
        students: r.attempts.map((x) => ({ name: x.student_name, score: x.score, total: x.total, pct: x.pct, submitted_at: x.created_at })),
        per_question: r.per_question,
      });
    }
  );

  return server;
}
