import { readCurrentBranches, readPendingHooks, readCardsInHand, readTension } from "@/lib/repo";
import BranchPicker from "@/components/BranchPicker";

export const dynamic = "force-dynamic";

export default async function ComposePage() {
  const [branches, hooks, cards, tension] = await Promise.all([
    readCurrentBranches(),
    readPendingHooks(),
    readCardsInHand(),
    readTension(),
  ]);

  if (!branches) {
    return (
      <div className="space-y-4">
        <h1 className="font-serif text-3xl">Composer</h1>
        <p className="text-ink-600 max-w-xl">
          Aucun chapitre en attente de choix. L'orchestrateur n'a pas (encore)
          généré de sentiers. Lance Claude Code dans le repo et demande
          {" "}<code className="bg-ink-100 px-1">« Lance le chapitre suivant »</code>.
        </p>
      </div>
    );
  }

  const openHooks = hooks.filter((h) => h.status === "open").length;
  const tensionScore = tension.current_score;

  return (
    <div className="space-y-6">
      <header className="border-b border-ink-200 pb-4">
        <h1 className="font-serif text-3xl">
          Chapitre {branches.chapter}
          {branches.title ? ` — ${branches.title}` : ""}
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          Tension narrative : <span className="font-mono">{tensionScore}/100</span>
          {" "}({tension.current_classification}) ·
          {" "}Promesses ouvertes : <span className="font-mono">{openHooks}</span> ·
          {" "}Cartes en main : <span className="font-mono">{cards.length}</span>
        </p>
      </header>

      <BranchPicker branches={branches} />
    </div>
  );
}
