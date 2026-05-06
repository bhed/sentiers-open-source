"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function StartForm({
  initialTitle,
  initialAuthor,
  availableDecks,
  currentDeck,
  canKickoff,
  warnings,
}: {
  initialTitle: string;
  initialAuthor: string;
  availableDecks: string[];
  currentDeck: string | null;
  canKickoff: boolean;
  warnings: string[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [author, setAuthor] = useState(initialAuthor);
  const [deck, setDeck] = useState(currentDeck ?? availableDecks[0] ?? "default");
  const [gameMode, setGameMode] = useState(true);
  const [kickoff, setKickoff] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMeta, setSavedMeta] = useState<{ title: string; author: string }>({
    title: initialTitle,
    author: initialAuthor,
  });

  // L'auteur peut taper son titre ici, mais canKickoff est calculé côté serveur
  // depuis tree/narrative-tree.json. Tant qu'on n'a pas écrit le titre dans le
  // tree, le bouton reste désactivé. On considère donc le titre courant comme
  // "saved" si l'utilisateur l'a tapé (ou s'il l'avait déjà au chargement).
  const ready =
    (canKickoff || (savedMeta.title.trim().length > 0)) && title.trim().length > 0;

  async function saveMeta(payload: { title?: string; author?: string }) {
    try {
      const res = await fetch("/api/meta", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { title: string; author: string };
      setSavedMeta({ title: data.title ?? "", author: data.author ?? "" });
      router.refresh();
    } catch {
      // silent
    }
  }

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          deck,
          game_mode: gameMode,
          kickoff,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setDone(true);
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="border border-ink-800 bg-ink-100 p-6 space-y-4">
        <p className="font-serif text-lg">Configuration enregistrée.</p>
        {kickoff ? (
          <KickoffInstructions />
        ) : (
          <p className="text-sm text-ink-800">
            Tu peux continuer à éditer la bible et le plan, puis revenir pour
            lancer plus tard.
          </p>
        )}
      </div>
    );
  }

  return (
    <section className="space-y-6 border-t border-ink-200 pt-6">
      <h2 className="font-serif text-xl">Configuration du roman</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Titre">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => {
              if (title.trim() !== savedMeta.title) saveMeta({ title });
            }}
            placeholder="Le retour de Lucien"
            className="w-full border border-ink-200 bg-white px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Auteur">
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            onBlur={() => {
              if (author.trim() !== savedMeta.author) saveMeta({ author });
            }}
            placeholder="Baptiste Hédiard"
            className="w-full border border-ink-200 bg-white px-3 py-2 text-sm"
          />
        </Field>
      </div>

      <Field label="Deck de cartes twist">
        <div className="flex flex-wrap gap-2">
          {availableDecks.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeck(d)}
              className={
                "border px-3 py-1 text-sm transition-colors " +
                (deck === d
                  ? "border-ink-800 bg-ink-100"
                  : "border-ink-200 hover:border-ink-400 bg-white")
              }
            >
              {d}
            </button>
          ))}
        </div>
      </Field>

      <div className="space-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={gameMode}
            onChange={(e) => setGameMode(e.target.checked)}
          />
          Activer le mode game (cartes twist piochées à chaque chapitre)
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={kickoff}
            onChange={(e) => setKickoff(e.target.checked)}
          />
          Demander à l'orchestrateur de lancer le chapitre 1 immédiatement
        </label>
      </div>

      {warnings.length > 0 && (
        <div className="border border-accent-dim bg-ink-100 p-3 text-sm space-y-1">
          <div className="font-medium">Avant de lancer :</div>
          <ul className="list-disc list-inside text-ink-800">
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center gap-4">
        <button
          disabled={!ready || submitting}
          onClick={submit}
          className="border border-ink-800 px-4 py-2 disabled:opacity-40 hover:bg-ink-800 hover:text-ink-50 transition-colors"
        >
          {submitting
            ? "Enregistrement…"
            : kickoff
              ? "Enregistrer + lancer le chapitre 1"
              : "Enregistrer la config"}
        </button>
        {!ready && !submitting && (
          <span className="text-xs text-ink-400">
            Complète au moins le titre, le synopsis et 1 personnage.
          </span>
        )}
        {error && <span className="text-sm text-accent">{error}</span>}
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-wide text-ink-400 mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}

function KickoffInstructions() {
  const cmd = `claude "Lance le chapitre 1"`;
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-3 text-sm text-ink-800">
      <p>
        <strong>Claude Code</strong> est la CLI Anthropic qui lit
        {" "}<code className="bg-ink-50 px-1">CLAUDE.md</code> et orchestre les agents.
        Il faut le démarrer dans un terminal — pas dans PowerShell directement.
      </p>

      <ol className="list-decimal list-inside space-y-2">
        <li>
          Ouvre un terminal dans le dossier du projet (PowerShell, bash, ou
          ton IDE).
        </li>
        <li>
          Lance Claude Code avec ton instruction en argument :
          <div className="mt-2 flex items-stretch gap-2">
            <code className="flex-1 bg-ink-50 border border-ink-200 px-3 py-2 font-mono text-xs">
              {cmd}
            </code>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(cmd);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                } catch {}
              }}
              className="border border-ink-200 px-3 py-2 text-xs hover:border-ink-800 hover:bg-ink-800 hover:text-ink-50 transition-colors whitespace-nowrap"
            >
              {copied ? "✓ Copié" : "Copier"}
            </button>
          </div>
          <p className="text-xs text-ink-400 mt-1">
            (ou démarre <code className="bg-ink-50 px-1">claude</code> sans argument
            puis tape l'instruction au prompt)
          </p>
        </li>
        <li>
          L'orchestrateur lit{" "}
          <code className="bg-ink-50 px-1">.work/kickoff-request.json</code>{" "}
          et déclenche card-dealer → chapter-planner → branch-master.
        </li>
      </ol>

      <p className="text-xs text-ink-400 pt-2 border-t border-ink-200">
        Pas Claude Code installé ? Voir{" "}
        <a
          href="https://claude.com/claude-code"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          claude.com/claude-code
        </a>
        .
      </p>
    </div>
  );
}
