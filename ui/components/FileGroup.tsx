"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FileEditor from "./FileEditor";

export default function FileGroup({
  dir,
  label,
  initialFiles,
  hint,
  newFilePrompt = "Nom court (kebab-case)",
}: {
  dir: string;
  label: string;
  initialFiles: string[];
  hint?: string;
  newFilePrompt?: string;
}) {
  const router = useRouter();
  const [files, setFiles] = useState<string[]>(initialFiles);
  const [creating, setCreating] = useState(false);
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function create() {
    if (!/^[a-z0-9][a-z0-9_-]{0,48}$/.test(slug)) {
      setError("Slug invalide (kebab-case, ex : lucien, chambre-meublee).");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/files/new", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ dir, slug }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
      }
      setFiles((f) => [...f, `${slug}.md`].sort());
      setSlug("");
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setCreating(false);
    }
  }

  return (
    <section className="space-y-2">
      <header className="flex items-baseline justify-between">
        <h3 className="font-serif text-lg">{label}</h3>
        <span className="text-xs text-ink-400">
          {files.length} fiche{files.length > 1 ? "s" : ""}
        </span>
      </header>
      {hint && <p className="text-xs text-ink-400 -mt-1">{hint}</p>}

      <div className="space-y-1">
        {files.map((f) => {
          const slug = f.replace(/\.md$/, "");
          return (
            <FileEditor
              key={f}
              path={`${dir}/${f}`}
              label={slug}
              minWords={30}
              rows={18}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase())}
          placeholder={newFilePrompt}
          className="flex-1 sm:flex-none sm:w-64 border border-ink-200 bg-white px-3 py-1.5 text-sm font-mono"
        />
        <button
          type="button"
          onClick={create}
          disabled={creating || !slug}
          className="border border-ink-800 px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-ink-800 hover:text-ink-50 transition-colors"
        >
          {creating ? "Création…" : "+ Ajouter"}
        </button>
        {error && <span className="text-xs text-accent">{error}</span>}
      </div>
    </section>
  );
}
