import { readTension } from "@/lib/repo";
import TensionChart from "@/components/TensionChart";

export const dynamic = "force-dynamic";

export default async function TensionPage() {
  const tension = await readTension();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl mb-2">Jauge de tension</h1>
        <p className="text-sm text-ink-600">
          Score 0-100 par chapitre canonique. Repère les ventres mous, les
          pics non préparés, les fins de chapitre qui retombent.
        </p>
      </header>

      <TensionChart history={tension.history} />

      <section className="border-t border-ink-200 pt-4">
        <h2 className="font-serif text-xl mb-2">Détail par chapitre</h2>
        <table className="w-full text-sm">
          <thead className="border-b border-ink-200 text-left text-ink-400">
            <tr>
              <th className="py-2">Chap.</th>
              <th>Score</th>
              <th>Classe</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {tension.history.map((e) => (
              <tr key={e.chapter} className="border-b border-ink-200">
                <td className="py-2 font-mono">{e.chapter}</td>
                <td className="font-mono">{e.score}</td>
                <td>{e.classification}</td>
                <td className="text-ink-600">{e.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
