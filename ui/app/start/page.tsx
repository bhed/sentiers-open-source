import { readReadiness, listCharacterFiles, listUniverseFiles } from "@/lib/repo";
import StartForm from "@/components/StartForm";
import FileEditor from "@/components/FileEditor";
import FileGroup from "@/components/FileGroup";

export const dynamic = "force-dynamic";

export default async function StartPage() {
  const [r, characters, universe] = await Promise.all([
    readReadiness(),
    listCharacterFiles(),
    listUniverseFiles(),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-serif text-3xl mb-2">Lancer un nouveau livre</h1>
        <p className="text-sm text-ink-600 max-w-2xl">
          Édite la bible et le plan, choisis le deck, puis lance le chapitre 1.
          Tout est sauvegardé directement dans le repo — pas de base, pas de
          synchronisation à attendre.
        </p>
      </header>

      {r.has_started && (
        <div className="border border-accent-dim bg-ink-100 p-4 text-sm">
          ⚠ Un roman est déjà en cours d'écriture (au moins un chapitre canonique
          existe). Modifier la bible maintenant peut désynchroniser ce qui est
          écrit. Si tu veux repartir d'un état antérieur, passe par <a className="underline" href="/rewind">Rewind</a>.
        </div>
      )}

      <Checklist r={r} />

      <section className="space-y-4">
        <h2 className="font-serif text-xl">Synopsis et plan</h2>
        <FileEditor
          path="story/synopsis.md"
          label="Synopsis"
          hint="Pitch en 3 paragraphes, thèmes, ce qui ne doit jamais arriver."
          minWords={50}
          rows={16}
          defaultOpen={r.synopsis_words < 50 || r.synopsis_is_placeholder}
        />
        <FileEditor
          path="story/plan.md"
          label="Plan général"
          hint="Découpage chapitre par chapitre, à grain moyen."
          minWords={100}
          rows={18}
          defaultOpen={r.plan_words < 100 || r.plan_is_placeholder}
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-xl">Bible</h2>
        <p className="text-xs text-ink-400 -mt-2">
          80 % de la qualité du roman se joue ici. Investis-y du temps.
        </p>
        <FileEditor
          path="bible/style.md"
          label="Style"
          hint="Voix narrative, registre, rythme, métriques cibles pour le linter."
          minWords={500}
          rows={22}
        />
        <FileEditor
          path="bible/structure.md"
          label="Structure"
          hint="Arc narratif type, suivi des promesses."
          minWords={200}
          rows={18}
        />
      </section>

      <FileGroup
        dir="bible/characters"
        label="Personnages"
        initialFiles={characters}
        hint="Chaque fichier = une fiche personnage (3 traits permanents, voix, comportement)."
        newFilePrompt="ex: lucien, marie, le-pere"
      />

      <FileGroup
        dir="bible/universe"
        label="Lieux"
        initialFiles={universe}
        hint="Lieux récurrents (un bar, une chambre, un quartier)."
        newFilePrompt="ex: bar-charlies, chambre-meublee"
      />

      <StartForm
        initialTitle={r.title}
        initialAuthor={r.author}
        availableDecks={r.available_decks}
        currentDeck={r.active_deck}
        canKickoff={canKickoff(r)}
        warnings={collectWarnings(r)}
      />
    </div>
  );
}

function canKickoff(r: { has_title: boolean; synopsis_words: number; synopsis_is_placeholder: boolean; character_count: number }): boolean {
  return (
    r.has_title &&
    r.synopsis_words >= 50 &&
    !r.synopsis_is_placeholder &&
    r.character_count >= 1
  );
}

function collectWarnings(r: Awaited<ReturnType<typeof readReadiness>>): string[] {
  const w: string[] = [];
  if (!r.has_title) w.push("Pas de titre — donne-le ci-dessous.");
  if (!r.has_author) w.push("Pas d'auteur — donne-le ci-dessous.");
  if (r.synopsis_words < 50) w.push(`Synopsis trop court (${r.synopsis_words} mots, vise 80+).`);
  if (r.synopsis_is_placeholder) w.push("Synopsis encore au format template — édite la section ci-dessus.");
  if (r.plan_words < 100) w.push(`Plan trop court (${r.plan_words} mots, vise 200+).`);
  if (r.plan_is_placeholder) w.push("Plan encore au format template — édite la section ci-dessus.");
  if (r.character_count < 1) w.push("Aucun personnage documenté — ajoute-en au moins un dans la section Personnages.");
  return w;
}

function Checklist({ r }: { r: Awaited<ReturnType<typeof readReadiness>> }) {
  const items: { ok: boolean; label: string; hint?: string }[] = [
    { ok: r.has_title, label: "Titre du roman", hint: r.title || "—" },
    { ok: r.has_author, label: "Auteur", hint: r.author || "—" },
    {
      ok: r.synopsis_words >= 50 && !r.synopsis_is_placeholder,
      label: "Synopsis",
      hint: `${r.synopsis_words} mots${r.synopsis_is_placeholder ? " (template)" : ""}`,
    },
    {
      ok: r.plan_words >= 100 && !r.plan_is_placeholder,
      label: "Plan général",
      hint: `${r.plan_words} mots${r.plan_is_placeholder ? " (template)" : ""}`,
    },
    {
      ok: r.character_count >= 1,
      label: "Personnages documentés",
      hint: `${r.character_count} fiche${r.character_count > 1 ? "s" : ""}`,
    },
    {
      ok: r.universe_count >= 1,
      label: "Lieux documentés (recommandé)",
      hint: `${r.universe_count} fiche${r.universe_count > 1 ? "s" : ""}`,
    },
    {
      ok: !!r.active_deck,
      label: "Deck actif",
      hint: r.active_deck || "non défini",
    },
  ];

  return (
    <section className="border border-ink-200 bg-white p-4">
      <h2 className="font-serif text-xl mb-3">Checklist de prêt</h2>
      <ul className="space-y-1">
        {items.map((i) => (
          <li key={i.label} className="flex items-baseline gap-3 text-sm">
            <span className="font-mono w-5">{i.ok ? "✓" : "·"}</span>
            <span className={i.ok ? "" : "text-ink-400"}>{i.label}</span>
            {i.hint && <span className="ml-auto text-ink-400 text-xs">{i.hint}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
