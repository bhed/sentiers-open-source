import { NextResponse } from "next/server";
import { readFile, writeFile, unlink, symlink, lstat } from "node:fs/promises";
import { join } from "node:path";
import { REPO_ROOT } from "@/lib/repo";

interface StartPayload {
  title: string;
  author: string;
  deck: string;
  game_mode: boolean;
  kickoff: boolean;
}

export async function POST(req: Request) {
  let body: StartPayload;
  try {
    body = (await req.json()) as StartPayload;
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  if (!body.title || !body.title.trim()) {
    return NextResponse.json({ error: "title required" }, { status: 400 });
  }

  // 1. Update tree/narrative-tree.json with title, author, timestamps
  const treePath = join(REPO_ROOT, "tree", "narrative-tree.json");
  const treeRaw = await readFile(treePath, "utf-8");
  const tree = JSON.parse(treeRaw) as Record<string, unknown>;
  tree.title = body.title.trim();
  tree.author = body.author.trim();
  const now = new Date().toISOString();
  if (!tree.created_at) tree.created_at = now;
  tree.updated_at = now;
  await writeFile(treePath, JSON.stringify(tree, null, 2) + "\n", "utf-8");

  // 2. Switch the active deck
  // Try a real symlink first; on failure (Windows without symlink privileges),
  // fall back to a pointer file deck/.active-pointer.
  const deckActive = join(REPO_ROOT, "deck", "active");
  let deckSwitchMethod: "symlink" | "pointer" = "symlink";
  try {
    try {
      const lst = await lstat(deckActive);
      if (lst.isSymbolicLink() || lst.isFile()) {
        await unlink(deckActive);
      }
    } catch {}
    await symlink(body.deck, deckActive, "dir");
  } catch {
    deckSwitchMethod = "pointer";
    await writeFile(
      join(REPO_ROOT, "deck", ".active-pointer"),
      body.deck.trim() + "\n",
      "utf-8",
    );
  }

  // 3. Write kickoff request for the orchestrator
  const kickoffPath = join(REPO_ROOT, ".work", "kickoff-request.json");
  await ensureDir(join(REPO_ROOT, ".work"));
  await writeFile(
    kickoffPath,
    JSON.stringify(
      {
        title: tree.title,
        author: tree.author,
        deck: body.deck,
        game_mode: body.game_mode,
        kickoff_requested: body.kickoff,
        deck_switch_method: deckSwitchMethod,
        requested_at: now,
      },
      null,
      2,
    ) + "\n",
    "utf-8",
  );

  return NextResponse.json({ ok: true, deck_switch_method: deckSwitchMethod });
}

async function ensureDir(path: string) {
  const { mkdir } = await import("node:fs/promises");
  try {
    await mkdir(path, { recursive: true });
  } catch {}
}
