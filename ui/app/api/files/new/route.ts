import { NextResponse } from "next/server";
import { readFile, writeFile, access } from "node:fs/promises";
import { join } from "node:path";
import { REPO_ROOT } from "@/lib/repo";

/**
 * Crée un nouveau fichier dans bible/characters/ ou bible/universe/ depuis
 * le template. Slug obligatoire (kebab-case, sans extension).
 */

const ALLOWED_DIRS: Record<string, { template: string }> = {
  "bible/characters": { template: "bible/characters/_template.md" },
  "bible/universe": { template: "bible/universe/_template.md" },
};

const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,48}$/;

export async function POST(req: Request) {
  let body: { dir?: string; slug?: string };
  try {
    body = (await req.json()) as { dir?: string; slug?: string };
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  if (!body.dir || !body.slug) {
    return NextResponse.json({ error: "dir and slug required" }, { status: 400 });
  }
  if (!ALLOWED_DIRS[body.dir]) {
    return NextResponse.json({ error: "dir not allowed" }, { status: 400 });
  }
  if (!SLUG_RE.test(body.slug)) {
    return NextResponse.json({ error: "invalid slug (kebab-case, [a-z0-9_-])" }, { status: 400 });
  }
  const targetRel = `${body.dir}/${body.slug}.md`;
  const targetAbs = join(REPO_ROOT, targetRel);
  try {
    await access(targetAbs);
    return NextResponse.json({ error: "file already exists" }, { status: 409 });
  } catch {}

  const template = await readFile(
    join(REPO_ROOT, ALLOWED_DIRS[body.dir].template),
    "utf-8",
  );
  await writeFile(targetAbs, template, "utf-8");
  return NextResponse.json({ ok: true, path: targetRel });
}
