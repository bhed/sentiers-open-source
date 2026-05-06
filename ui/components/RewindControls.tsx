"use client";

import { useState } from "react";

export default function RewindControls({
  chapters,
}: {
  chapters: { slug: string; number: number; bytes: number }[];
}) {
  const [target, setTarget] = useState<number | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (target === "" || typeof target !== "number") return;
    if (!confirm(`Rewind vers le chapitre ${target} ? L'historique sera préservé.`)) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/tree", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "rewind", target_chapter: target }),
      });
      if (!res.ok) throw new Error(await res.text());
      setDone(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="border border-ink-800 bg-ink-100 p-4">
        Rewind demandé. Reviens dans Claude Code pour reprendre la composition.
      </div>
    );
  }

  return (
    <section className="border-t border-ink-200 pt-4 space-y-3">
      <h2 className="font-serif text-xl">Choisir un point de rewind</h2>
      {chapters.length === 0 ? (
        <p className="text-sm text-ink-600">Aucun chapitre canonique encore écrit.</p>
      ) : (
        <>
          <select
            value={target === "" ? "" : String(target)}
            onChange={(e) => setTarget(e.target.value === "" ? "" : Number(e.target.value))}
            className="border border-ink-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">— Choisir un chapitre —</option>
            {chapters.map((c) => (
              <option key={c.slug} value={c.number}>
                Chapitre {c.number} ({c.slug})
              </option>
            ))}
          </select>
          <div className="flex items-center gap-3">
            <button
              disabled={target === "" || submitting}
              onClick={submit}
              className="border border-ink-800 px-4 py-2 disabled:opacity-40 hover:bg-ink-800 hover:text-ink-50 transition-colors"
            >
              {submitting ? "Envoi…" : "Rewind"}
            </button>
            {error && <span className="text-sm text-accent">{error}</span>}
          </div>
        </>
      )}
    </section>
  );
}
