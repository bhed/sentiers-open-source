import { NextResponse } from "next/server";
import { readFile, writeFile } from "node:fs/promises";
import { join, normalize, sep } from "node:path";
import { REPO_ROOT } from "@/lib/repo";

/**
 * Endpoint d'édition de fichiers du repo (lecture/écriture).
 *
 * Sécurité : on n'accepte que les chemins qui :
 *   - sont relatifs et ne sortent pas du repo,
 *   - matchent un pattern whitelisté (bible/, story/),
 *   - sont des .md.
 */

const ALLOWED_PATTERNS: RegExp[] = [
  /^story\/synopsis\.md$/,
  /^story\/plan\.md$/,
  /^bible\/style\.md$/,
  /^bible\/structure\.md$/,
  /^bible\/characters\/[a-z0-9][a-z0-9_-]*\.md$/,
  /^bible\/universe\/[a-z0-9][a-z0-9_-]*\.md$/,
];

function isAllowed(rel: string): boolean {
  const norm = normalize(rel).replaceAll(sep, "/");
  if (norm.startsWith("..") || norm.startsWith("/")) return false;
  return ALLOWED_PATTERNS.some((p) => p.test(norm));
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rel = url.searchParams.get("path") ?? "";
  if (!isAllowed(rel)) {
    return NextResponse.json({ error: "path not allowed" }, { status: 400 });
  }
  try {
    const content = await readFile(join(REPO_ROOT, rel), "utf-8");
    return NextResponse.json({ path: rel, content });
  } catch {
    return NextResponse.json({ path: rel, content: "" });
  }
}

export async function PUT(req: Request) {
  let body: { path?: string; content?: string };
  try {
    body = (await req.json()) as { path?: string; content?: string };
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  if (!body.path || typeof body.content !== "string") {
    return NextResponse.json({ error: "path and content required" }, { status: 400 });
  }
  if (!isAllowed(body.path)) {
    return NextResponse.json({ error: "path not allowed" }, { status: 400 });
  }
  await writeFile(join(REPO_ROOT, body.path), body.content, "utf-8");
  return NextResponse.json({ ok: true });
}
