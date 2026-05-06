import { NextResponse } from "next/server";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { REPO_ROOT } from "@/lib/repo";

/**
 * Met à jour le titre et/ou l'auteur dans tree/narrative-tree.json.
 * Appelé par /start sur blur des champs, sans déclencher de kickoff.
 */
export async function POST(req: Request) {
  let body: { title?: string; author?: string };
  try {
    body = (await req.json()) as { title?: string; author?: string };
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  if (typeof body.title !== "string" && typeof body.author !== "string") {
    return NextResponse.json({ error: "title or author required" }, { status: 400 });
  }

  const treePath = join(REPO_ROOT, "tree", "narrative-tree.json");
  const treeRaw = await readFile(treePath, "utf-8");
  const tree = JSON.parse(treeRaw) as Record<string, unknown>;
  if (typeof body.title === "string") tree.title = body.title.trim();
  if (typeof body.author === "string") tree.author = body.author.trim();
  const now = new Date().toISOString();
  if (!tree.created_at) tree.created_at = now;
  tree.updated_at = now;
  await writeFile(treePath, JSON.stringify(tree, null, 2) + "\n", "utf-8");

  return NextResponse.json({ ok: true, title: tree.title, author: tree.author });
}
