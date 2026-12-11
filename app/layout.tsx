import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QuizDesk: quizzes your Claude writes, hosted for your class",
  description: "Ask Claude for a quiz. QuizDesk hosts it, grades it and shows you who needs help.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
