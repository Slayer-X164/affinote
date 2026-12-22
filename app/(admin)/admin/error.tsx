"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="panel">
      <p>Unable to load this page.</p>
      <button className="btn" onClick={reset}>
        Retry
      </button>
    </section>
  );
}
