"use client";
import { useState } from "react";

export default function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="copy">
      <code>{text}</code>
      <button
        className="btn sm"
        type="button"
        onClick={async () => {
          try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch {}
        }}
      >
        {done ? "Copied" : label}
      </button>
    </div>
  );
}
