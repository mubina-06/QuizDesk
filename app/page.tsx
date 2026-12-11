import Nav from "@/components/Nav";
import { currentTeacher } from "@/lib/auth";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Home() {
  const t = await currentTeacher();
  return (
    <>
      <Nav teacherName={t?.name} />
      <main className="wrap">
        <section className="hero">
          <h1>Your Claude writes the quiz.<br />QuizDesk runs the class test.</h1>
          <p>
            Tell Claude &ldquo;make a 10-question quiz on photosynthesis for Class 7&rdquo;. It appears here as a live
            test link. Students open it on any phone, no app or login. You see every score and which questions the class got wrong.
          </p>
          <div className="row" style={{ marginTop: 22 }}>
            {t ? (
              <Link className="btn" href="/dashboard">Open my dashboard</Link>
            ) : (
              <form action="/api/session" method="post" className="row">
                <input type="hidden" name="action" value="create" />
                <input type="text" name="name" placeholder="Your name or school" required style={{ width: 260 }} />
                <button className="btn">Create free workspace</button>
              </form>
            )}
            <Link href="/login" className="small">Have a key? Log in</Link>
          </div>
        </section>

        <section className="grid steps" style={{ marginBottom: 28 }}>
          <div className="card"><h3>Connect Claude</h3><p className="muted">Paste your private QuizDesk link into Claude as a custom connector. Takes one minute.</p></div>
          <div className="card"><h3>Ask for a quiz</h3><p className="muted">Claude writes questions, options, answers and explanations, then saves them into QuizDesk.</p></div>
          <div className="card"><h3>Edit and share</h3><p className="muted">Fix any question in the editor, then send the link to your class WhatsApp group.</p></div>
          <div className="card"><h3>See who needs help</h3><p className="muted">Scores, class average and per-question accuracy. Ask Claude to read the results and plan the next lesson.</p></div>
        </section>

        <section className="card stack" style={{ marginBottom: 20 }}>
          <h2>Why not just use Claude?</h2>
          <p className="muted">
            Claude can write a great quiz, but a chat can&rsquo;t be sent to 40 students, can&rsquo;t mark them, and forgets
            everything when you close it. QuizDesk is the classroom side: a public test link, automatic grading,
            a gradebook that stays, and edits you make yourself. Your own Claude plan does the writing,
            so there is no AI inside QuizDesk and no AI bill.
          </p>
        </section>
      </main>
      <footer className="wrap">QuizDesk · no AI inside, your Claude does the thinking.</footer>
    </>
  );
}
