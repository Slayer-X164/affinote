"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function DiscardDraft({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const router = useRouter();
  async function discard() {
    if (!window.confirm("Discard this draft? You can’t undo this.")) return;
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/drafts?id=" + id, {
        method: "DELETE",
      });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      setError(true);
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      disabled={busy}
      onClick={discard}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-(--edge) px-3 hover:bg-rose-50"
    >
      <Trash2 aria-hidden />
      {error ? "Retry discard" : "Discard"}
    </button>
  );
}
