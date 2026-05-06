"use client";

import { useState } from "react";
import type { BranchesFile, BranchProposal } from "@/lib/repo";

export default function BranchPicker({ branches }: { branches: BranchesFile }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/branches", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chapter: branches.chapter, branch_id: selected }),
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
      <div className="border border-ink-800 bg-ink-100 p-6">
        <p className="font-serif text-lg">
          Sentier <span className="font-bold">{selected?.toUpperCase()}</span> retenu.
        </p>
        <p className="mt-2 text-sm text-ink-600">
          Reviens dans Claude Code, l'orchestrateur va reprendre la main avec
          {" "}<code>chapter-writer</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-ink-600">Trois sentiers s'ouvrent :</p>

      <div className="grid gap-4 md:grid-cols-3">
        {branches.branches.map((b) => (
          <BranchCard
            key={b.id}
            branch={b}
            selected={selected === b.id}
            onSelect={() => setSelected(b.id)}
          />
        ))}
      </div>

      <div className="flex items-center gap-4 mt-8">
        <button
          disabled={!selected || submitting}
          onClick={submit}
          className="border border-ink-800 px-4 py-2 disabled:opacity-40 hover:bg-ink-800 hover:text-ink-50 transition-colors"
        >
          {submitting ? "Envoi…" : selected ? `Choisir [${selected.toUpperCase()}]` : "Choisis un sentier"}
        </button>
        {error && <span className="text-sm text-accent">{error}</span>}
      </div>

      <details className="mt-8 text-sm text-ink-600">
        <summary className="cursor-pointer">Autres options</summary>
        <ul className="mt-2 space-y-1 list-disc list-inside">
          <li>
            <strong>✎ Personnaliser</strong> : écris ta propre direction dans
            Claude Code.
          </li>
          <li>
            <strong>↶ Rewind</strong> : reviens à un chapitre antérieur dans la
            vue <a className="underline" href="/rewind">Rewind</a>.
          </li>
        </ul>
      </details>
    </div>
  );
}

function BranchCard({
  branch,
  selected,
  onSelect,
}: {
  branch: BranchProposal;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={
        "text-left border p-4 transition-colors " +
        (selected
          ? "border-ink-800 bg-ink-100"
          : "border-ink-200 hover:border-ink-400 bg-white")
      }
    >
      <div className="text-xs uppercase tracking-wide text-ink-400 mb-1">
        Sentier [{branch.id.toUpperCase()}]
      </div>
      <h2 className="font-serif text-xl mb-2">{branch.title}</h2>
      <p className="text-sm text-ink-800 mb-3">{branch.summary}</p>
      <div className="text-xs text-ink-600 mb-3 italic">
        Registre : {branch.register_hint}
      </div>
      {branch.consequences.length > 0 && (
        <div className="text-xs text-ink-800 mb-2">
          → {branch.consequences[0]}
        </div>
      )}
      {branch.risks.length > 0 && (
        <div className="text-xs text-accent-dim">
          ⚠ {branch.risks[0]}
        </div>
      )}
      {branch.uses_card && (
        <div className="mt-3 inline-block border border-ink-200 px-2 py-1 text-xs">
          🃏 {branch.uses_card}
        </div>
      )}
    </button>
  );
}
