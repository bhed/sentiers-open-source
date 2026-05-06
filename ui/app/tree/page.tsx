import { readNarrativeTree } from "@/lib/repo";
import TreeView from "@/components/TreeView";

export const dynamic = "force-dynamic";

export default async function TreePage() {
  const tree = await readNarrativeTree();
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl mb-2">Arbre narratif</h1>
        <p className="text-sm text-ink-600 max-w-2xl">
          Chaque colonne est un chapitre. Le sentier canonique est noir, en
          haut. Les sentiers abandonnés (proposés par <code>branch-master</code>{" "}
          mais non choisis) descendent en pointillés. Survole une boîte pour
          mettre en valeur la suite descendante. Clique pour voir le détail
          et charger le texte du chapitre.
        </p>
      </header>
      <TreeView tree={tree} />
    </div>
  );
}
