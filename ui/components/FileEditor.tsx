"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function FileEditor({
  path,
  label,
  hint,
  minWords = 0,
  rows = 14,
  defaultOpen = false,
  onSaved,
  onDeleted,
  deletable = false,
}: {
  path: string;
  label: string;
  hint?: string;
  minWords?: number;
  rows?: number;
  defaultOpen?: boolean;
  onSaved?: () => void;
  onDeleted?: () => void;
  deletable?: boolean;
}) {
  const router = useRouter();
  const [content, setContent] = useState<string>("");
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(defaultOpen);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/files?path=${encodeURIComponent(path)}`)
      .then((r) => r.json())
      .then((d: { content: string }) => {
        if (!cancelled) {
          setContent(d.content ?? "");
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  const words = wordCount(content);
  const placeholder = isPlaceholder(content);
  const ok = words >= minWords && !placeholder;

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/files", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path, content }),
      });
      if (!res.ok) throw new Error(await res.text());
      setSavedAt(Date.now());
      setDirty(false);
      onSaved?.();
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur d'enregistrement");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="border border-ink-200">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left bg-white hover:bg-ink-100 transition-colors"
      >
        <div className="flex items-baseline gap-3 min-w-0">
          <span className="font-mono text-xs w-5">{ok ? "✓" : "·"}</span>
          <span className="font-medium">{label}</span>
          {hint && <span className="text-xs text-ink-400 truncate">{hint}</span>}
        </div>
        <div className="text-xs text-ink-400 font-mono whitespace-nowrap">
          {loaded ? `${words} mots` : "…"}
          {placeholder && " (template)"}
          {dirty && " · modifié"}
          {savedAt && !dirty && " · ✓ enregistré"}
          <span className="ml-3">{open ? "▴" : "▾"}</span>
        </div>
      </button>

      {open && (
        <div className="border-t border-ink-200 p-4 bg-ink-50 space-y-3">
          <div className="flex items-baseline justify-between text-xs text-ink-400">
            <code className="font-mono">{path}</code>
            {minWords > 0 && (
              <span>
                Minimum : <span className="font-mono">{minWords}</span> mots
              </span>
            )}
          </div>
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setDirty(true);
            }}
            rows={rows}
            spellCheck={false}
            className="w-full font-mono text-xs leading-relaxed bg-white border border-ink-200 p-3 focus:outline-none focus:border-ink-800 resize-y"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={save}
              disabled={saving || !dirty}
              className="border border-ink-800 px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-ink-800 hover:text-ink-50 transition-colors"
            >
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            {deletable && (
              <button
                type="button"
                onClick={async () => {
                  if (!confirm(`Supprimer ${path} ?`)) return;
                  const res = await fetch("/api/files", {
                    method: "PUT",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ path, content: "" }),
                  });
                  if (res.ok) {
                    setContent("");
                    onDeleted?.();
                  }
                }}
                className="text-xs text-ink-400 hover:text-accent underline"
              >
                Vider
              </button>
            )}
            {error && <span className="text-sm text-accent">{error}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

function wordCount(s: string): number {
  return s
    .replace(/^---[\s\S]*?---\s*/m, "")
    .replace(/[#*>`_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

const PLACEHOLDER_MARKERS = ["[titre]", "[pitch", "[à compléter", "[remplacer", "[Titre"];
function isPlaceholder(content: string): boolean {
  return PLACEHOLDER_MARKERS.some((m) => content.includes(m));
}
