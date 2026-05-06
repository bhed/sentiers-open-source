import { readNarrativeTree, listChapters } from "@/lib/repo";
import RewindControls from "@/components/RewindControls";

export const dynamic = "force-dynamic";

export default async function RewindPage() {
  const [tree, chapters] = await Promise.all([readNarrativeTree(), listChapters()]);

  const canonicalNodes = tree.canonical_path.map((id) => tree.nodes[id]).filter(Boolean);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl mb-2">Rewind narratif</h1>
        <p className="text-sm text-ink-600 max-w-2xl">
          Reviens à un chapitre passé pour explorer une autre branche.
          L'historique n'est jamais détruit — la branche abandonnée reste
          visible dans l'arbre, marquée comme non-canonique.
        </p>
      </header>

      <section>
        <h2 className="font-serif text-xl mb-3">Chemin canonique</h2>
        <ol className="space-y-1">
          {canonicalNodes.map((n) => (
            <li key={n.title} className="flex items-baseline gap-3 text-sm">
              <span className="font-mono text-ink-400">C{n.chapter.toString().padStart(2, "0")}</span>
              <span>{n.title || "—"}</span>
              {n.tension > 0 && (
                <span className="ml-auto text-ink-400 font-mono">tension {n.tension}</span>
              )}
            </li>
          ))}
        </ol>
      </section>

      <RewindControls chapters={chapters} />
    </div>
  );
}
