import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sentiers",
  description: "Le jardin aux sentiers qui bifurquent — atelier d'écriture agentique.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-ink-50 text-ink-900">
        <header className="border-b border-ink-200 px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-serif text-xl no-underline hover:text-accent">
            Sentiers
          </Link>
          <nav className="flex gap-6 text-sm">
            <Link href="/start" className="no-underline hover:text-accent">
              Démarrer
            </Link>
            <Link href="/tree" className="no-underline hover:text-accent">
              Arbre
            </Link>
            <Link href="/compose" className="no-underline hover:text-accent">
              Composer
            </Link>
            <Link href="/tension" className="no-underline hover:text-accent">
              Tension
            </Link>
            <Link href="/rewind" className="no-underline hover:text-accent">
              Rewind
            </Link>
          </nav>
        </header>
        <main className="px-6 py-8 max-w-6xl mx-auto">{children}</main>
        <footer className="border-t border-ink-200 px-6 py-4 mt-16 text-xs text-ink-400">
          Sentiers · alpha · MIT
        </footer>
      </body>
    </html>
  );
}
