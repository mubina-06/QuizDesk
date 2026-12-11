import Nav from "@/components/Nav";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <Nav />
      <main className="wrap" style={{ maxWidth: 520 }}>
        <form action="/api/session" method="post" className="card stack">
          <h2>Teacher login</h2>
          <p className="muted small">Paste the workspace key shown on your dashboard (it starts with <code>qd_</code>).</p>
          <input type="hidden" name="action" value="login" />
          <input type="text" name="key" placeholder="qd_..." required autoFocus />
          {sp.error && <p className="err small">That key didn&rsquo;t match a workspace.</p>}
          <button className="btn">Log in</button>
        </form>
      </main>
    </>
  );
}
