import Link from "next/link";
import { readNarrativeTree, listChapters } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tree, chapters] = await Promise.all([readNarrativeTree(), listChapters()]);
  const totalNodes = Object.keys(tree.nodes).length;
  const canonicalLength = tree.canonical_path.length;
  const notStarted = chapters.length === 0;

  return (
    <div className="space-y-12">
      <section>
        <h1 className="font-serif text-5xl mb-4">{tree.title || "Roman sans titre"}</h1>
        <p className="text-ink-600 max-w-2xl">
          {tree.author ? `par ${tree.author}` : "auteur·rice non défini·e"} —
          {" "}
          {totalNodes} nœud{totalNodes > 1 ? "s" : ""} dans l'arbre,
          {" "}
          {canonicalLength} chapitre{canonicalLength > 1 ? "s" : ""} canonique{canonicalLength > 1 ? "s" : ""}.
        </p>
      </section>

      {notStarted && (
        <section className="border border-ink-800 bg-ink-100 p-6">
          <h2 className="font-serif text-2xl mb-2">Pas encore commencé.</h2>
          <p className="text-sm text-ink-800 mb-4 max-w-xl">
            Configure le titre, choisis ton deck de cartes twist et lance le
            chapitre 1. La page <em>Démarrer</em> te dit ce qui est prêt et ce
            qui manque.
          </p>
          <Link
            href="/start"
            className="inline-block border border-ink-800 px-4 py-2 no-underline hover:bg-ink-800 hover:text-ink-50 transition-colors"
          >
            → Démarrer un livre
          </Link>
        </section>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card href="/start" title="Démarrer" description="Configurer le titre, le deck, et lancer le premier chapitre." />
        <Card href="/tree" title="Arbre" description="Visualiser les sentiers parcourus et abandonnés." />
        <Card href="/compose" title="Composer" description="Choisir le prochain sentier proposé par branch-master." />
        <Card href="/tension" title="Tension" description="Courbe de tension chapitre par chapitre." />
        <Card href="/rewind" title="Rewind" description="Revenir à un chapitre passé, explorer une autre branche." />
      </section>
    </div>
  );
}

function Card({ href, title, description }: { href: string; title: string; description: string }) {
  return (
    <Link
      href={href as never}
      className="block border border-ink-200 p-4 no-underline hover:border-accent hover:bg-ink-100 transition-colors"
    >
      <h2 className="font-serif text-xl mb-2">{title}</h2>
      <p className="text-sm text-ink-600">{description}</p>
    </Link>
  );
}
