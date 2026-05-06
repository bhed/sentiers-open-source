import { readFile, readdir, stat, lstat } from "node:fs/promises";
import { join, resolve } from "node:path";

/**
 * Sentiers — accès lecture au dépôt parent.
 *
 * L'UI tourne dans `<repo>/ui/` et lit les fichiers de l'arborescence parente
 * directement : pas de DB, le repo *est* la source de vérité.
 */

export const REPO_ROOT = resolve(process.cwd(), "..");

/**
 * Résout `state/current` vers le dossier d'état courant, en tolérant :
 *  - un vrai symlink (Linux/macOS, ou Windows avec core.symlinks=true)
 *  - un fichier texte contenant le nom du dossier cible (Windows par défaut,
 *    où git checkout matérialise le symlink comme un fichier de 10 octets)
 *  - un dossier réel (si l'utilisateur a copié au lieu de symlinker)
 *  - l'absence totale → fallback sur le dernier `state/chapter-NN/` trouvé,
 *    ou null s'il n'y en a aucun.
 */
export async function resolveCurrentStateDir(): Promise<string | null> {
  const currentPath = join(REPO_ROOT, "state", "current");
  try {
    const lst = await lstat(currentPath);
    if (lst.isSymbolicLink() || lst.isDirectory()) {
      return currentPath;
    }
    if (lst.isFile()) {
      const target = (await readFile(currentPath, "utf-8")).trim();
      const resolved = join(REPO_ROOT, "state", target);
      try {
        const s = await stat(resolved);
        if (s.isDirectory()) return resolved;
      } catch {}
    }
  } catch {}

  try {
    const stateDir = join(REPO_ROOT, "state");
    const entries = await readdir(stateDir);
    const chapters = entries
      .filter((e) => /^chapter-\d+$/.test(e))
      .sort()
      .reverse();
    if (chapters.length > 0) return join(stateDir, chapters[0]);
  } catch {}

  return null;
}

export interface ReadinessReport {
  title: string;
  author: string;
  has_title: boolean;
  has_author: boolean;
  synopsis_words: number;
  synopsis_is_placeholder: boolean;
  plan_words: number;
  plan_is_placeholder: boolean;
  character_count: number;
  universe_count: number;
  active_deck: string | null;
  available_decks: string[];
  has_started: boolean;
}

const PLACEHOLDER_MARKERS = ["[titre]", "[pitch", "[à compléter", "[remplacer", "[Titre"];

function isPlaceholder(content: string): boolean {
  return PLACEHOLDER_MARKERS.some((m) => content.includes(m));
}

function wordCount(s: string): number {
  return s
    .replace(/^---[\s\S]*?---\s*/m, "")
    .replace(/[#*>`_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

async function safeRead(path: string): Promise<string> {
  try {
    return await readFile(path, "utf-8");
  } catch {
    return "";
  }
}

async function listMdFiles(dir: string, excludePrefix = "_"): Promise<string[]> {
  try {
    const entries = await readdir(dir);
    return entries.filter(
      (e) => e.endsWith(".md") && !e.startsWith(excludePrefix) && e !== "README.md",
    );
  } catch {
    return [];
  }
}

export async function listCharacterFiles(): Promise<string[]> {
  return listMdFiles(join(REPO_ROOT, "bible", "characters"));
}

export async function listUniverseFiles(): Promise<string[]> {
  return listMdFiles(join(REPO_ROOT, "bible", "universe"));
}

export async function readReadiness(): Promise<ReadinessReport> {
  const tree = await readNarrativeTree();
  const synopsis = await safeRead(join(REPO_ROOT, "story", "synopsis.md"));
  const plan = await safeRead(join(REPO_ROOT, "story", "plan.md"));
  const characters = await listMdFiles(join(REPO_ROOT, "bible", "characters"));
  const universe = await listMdFiles(join(REPO_ROOT, "bible", "universe"));

  let activeDeck: string | null = null;
  const activeDeckPath = join(REPO_ROOT, "deck", "active");
  try {
    const lst = await lstat(activeDeckPath);
    if (lst.isSymbolicLink()) {
      const { readlink } = await import("node:fs/promises");
      activeDeck = (await readlink(activeDeckPath)).replace(/[/\\]+$/, "");
    } else if (lst.isFile()) {
      activeDeck = (await readFile(activeDeckPath, "utf-8")).trim();
    } else if (lst.isDirectory()) {
      activeDeck = "active";
    }
  } catch {
    const pointer = await safeRead(join(REPO_ROOT, "deck", ".active-pointer"));
    if (pointer) activeDeck = pointer.trim();
  }

  let availableDecks: string[] = [];
  try {
    const entries = await readdir(join(REPO_ROOT, "deck"), { withFileTypes: true });
    availableDecks = entries
      .filter((e) => e.isDirectory() && e.name !== "active")
      .map((e) => e.name)
      .sort();
  } catch {}

  const chapters = await listChapters();

  return {
    title: tree.title || "",
    author: tree.author || "",
    has_title: Boolean(tree.title?.trim()),
    has_author: Boolean(tree.author?.trim()),
    synopsis_words: wordCount(synopsis),
    synopsis_is_placeholder: synopsis.length > 0 && isPlaceholder(synopsis),
    plan_words: wordCount(plan),
    plan_is_placeholder: plan.length > 0 && isPlaceholder(plan),
    character_count: characters.length,
    universe_count: universe.length,
    active_deck: activeDeck,
    available_decks: availableDecks,
    has_started: chapters.length > 0,
  };
}

export interface NarrativeNode {
  chapter: number;
  branch_id: string | null;
  kind?: "chapter" | "synopsis";
  parent: string | null;
  children: string[];
  title: string;
  canonical: boolean;
  file: string | null;
  tension: number;
  register: string | null;
  card_played: string | null;
  hooks_opened: string[];
  hooks_closed: string[];
  achievements: string[];
  created_at: string;
}

export interface NarrativeTree {
  version: string;
  title: string;
  author: string;
  created_at: string;
  updated_at: string;
  root: string;
  canonical_path: string[];
  nodes: Record<string, NarrativeNode>;
}

export async function readNarrativeTree(): Promise<NarrativeTree> {
  const path = join(REPO_ROOT, "tree", "narrative-tree.json");
  const raw = await readFile(path, "utf-8");
  return JSON.parse(raw) as NarrativeTree;
}

export interface TensionEntry {
  chapter: number;
  score: number;
  classification: string;
  notes?: string;
  signals?: { "+": string[]; "-": string[] };
}

export interface TensionFile {
  history: TensionEntry[];
  current_score: number;
  current_classification: string;
}

const DEFAULT_TENSION: TensionFile = {
  history: [{ chapter: 0, score: 0, classification: "départ" }],
  current_score: 0,
  current_classification: "départ",
};

export async function readTension(): Promise<TensionFile> {
  const dir = await resolveCurrentStateDir();
  if (!dir) return DEFAULT_TENSION;
  const path = join(dir, "tension.json");
  try {
    const raw = await readFile(path, "utf-8");
    return JSON.parse(raw) as TensionFile;
  } catch {
    return DEFAULT_TENSION;
  }
}

export interface BranchProposal {
  id: string;
  title: string;
  summary: string;
  register_hint: string;
  axis_of_difference?: string;
  consequences: string[];
  risks: string[];
  honors_hooks: string[];
  opens_hooks: string[];
  closes_hooks: string[];
  uses_card: string | null;
  estimated_tension_delta: string;
}

export interface BranchesFile {
  chapter: number;
  title: string;
  generated_at: string;
  mode: "interactive" | "blind";
  blind_mood: string | null;
  branches: BranchProposal[];
  diversity_check: "PASS" | "FAIL";
  notes_pour_orchestrateur?: string;
}

/**
 * Charge le fichier de propositions de sentiers du chapitre courant.
 * Retourne null s'il n'y a pas de chapitre en cours de composition.
 */
export async function readCurrentBranches(): Promise<BranchesFile | null> {
  const workDir = join(REPO_ROOT, ".work");
  try {
    const files = await readdir(workDir);
    const candidates = files
      .filter((f) => /^chapter-\d+-branches\.json$/.test(f))
      .sort()
      .reverse();
    if (candidates.length === 0) return null;
    const raw = await readFile(join(workDir, candidates[0]), "utf-8");
    return JSON.parse(raw) as BranchesFile;
  } catch {
    return null;
  }
}

export interface Chapter {
  slug: string;
  number: number;
  path: string;
  content: string;
}

export async function readChapter(slug: string): Promise<Chapter | null> {
  const path = join(REPO_ROOT, "story", "chapters", slug);
  try {
    const content = await readFile(path, "utf-8");
    const match = slug.match(/^(\d+)/);
    return {
      slug,
      number: match ? Number(match[1]) : 0,
      path,
      content,
    };
  } catch {
    return null;
  }
}

export async function listChapters(): Promise<{ slug: string; number: number; bytes: number }[]> {
  const dir = join(REPO_ROOT, "story", "chapters");
  try {
    const files = await readdir(dir);
    const chapters = await Promise.all(
      files
        .filter((f) => f.endsWith(".md") && f !== ".gitkeep")
        .map(async (f) => {
          const s = await stat(join(dir, f));
          const match = f.match(/^(\d+)/);
          return {
            slug: f,
            number: match ? Number(match[1]) : 0,
            bytes: s.size,
          };
        }),
    );
    return chapters.sort((a, b) => a.number - b.number);
  } catch {
    return [];
  }
}

export interface PendingHook {
  status: "open" | "resolved" | "subverted" | "forgotten";
  description: string;
}

export async function readPendingHooks(): Promise<PendingHook[]> {
  const dir = await resolveCurrentStateDir();
  if (!dir) return [];
  const path = join(dir, "pending_hooks.md");
  try {
    const raw = await readFile(path, "utf-8");
    const lines = raw.split("\n");
    const hooks: PendingHook[] = [];
    for (const line of lines) {
      const m = line.match(/^- \[(open|resolved|subverted|forgotten)\] (.+)$/);
      if (m) hooks.push({ status: m[1] as PendingHook["status"], description: m[2] });
    }
    return hooks;
  } catch {
    return [];
  }
}

export interface CardInHand {
  id: string;
  drawn_at: number;
  must_play_before: number;
  notes?: string;
}

export async function readCardsInHand(): Promise<CardInHand[]> {
  const dir = await resolveCurrentStateDir();
  if (!dir) return [];
  const path = join(dir, "cards_in_hand.md");
  try {
    const raw = await readFile(path, "utf-8");
    const blocks = raw.split(/\n- /).slice(1);
    return blocks.flatMap((b) => {
      const id = b.match(/id:\s*(\S+)/)?.[1];
      const drawn = b.match(/piochée_au:\s*(\d+)/)?.[1];
      const must = b.match(/doit_jouer_avant:\s*(\d+)/)?.[1];
      const notes = b.match(/notes:\s*(.+)/)?.[1];
      if (!id || !drawn || !must) return [];
      return [{
        id,
        drawn_at: Number(drawn),
        must_play_before: Number(must),
        notes,
      }];
    });
  } catch {
    return [];
  }
}
