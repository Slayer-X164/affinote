"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <section
      role="alert"
      className="rounded-2xl border border-(--edge) bg-white p-8"
    >
      <h2 className="font-semibold">We couldn’t load your account details.</h2>
      <button
        className="mt-3 cursor-pointer text-(--accent) underline"
        onClick={reset}
      >
        Try again
      </button>
    </section>
  );
}
