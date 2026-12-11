import { getQuizBySlug, publicQuiz } from "@/lib/quiz";
import { notFound } from "next/navigation";
import Take from "./Take";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const zz = await getQuizBySlug((await params).slug);
  return { title: zz ? `${zz.title} · QuizDesk` : "Quiz not found" };
}

export default async function StudentQuiz({ params }: { params: Promise<{ slug: string }> }) {
  const zz = await getQuizBySlug((await params).slug);
  if (!zz) notFound();
  return (
    <main className="wrap" style={{ maxWidth: 720, padding: "24px 20px 60px" }}>
      <div className="small muted" style={{ marginBottom: 8 }}>Quiz<b style={{ color: "var(--brand)" }}>Desk</b></div>
      <Take quiz={publicQuiz(zz)} />
    </main>
  );
}
