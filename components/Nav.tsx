import Link from "next/link";

export default function Nav({ teacherName }: { teacherName?: string }) {
  return (
    <div className="wrap nav">
      <Link href="/" className="logo">Quiz<span>Desk</span></Link>
      {teacherName ? (
        <div className="row small">
          <Link href="/dashboard">Dashboard</Link>
          <span className="muted">{teacherName}</span>
          <form action="/api/session" method="post">
            <input type="hidden" name="action" value="logout" />
            <button className="btn ghost sm">Log out</button>
          </form>
        </div>
      ) : (
        <Link href="/login" className="btn ghost sm">Teacher login</Link>
      )}
    </div>
  );
}
