import { NextResponse } from "next/server";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { REPO_ROOT } from "@/lib/repo";

export async function POST(req: Request) {
  const body = (await req.json()) as { chapter: number; branch_id: string };
  if (!body.chapter || !body.branch_id) {
    return NextResponse.json({ error: "missing chapter or branch_id" }, { status: 400 });
  }

  const path = join(REPO_ROOT, ".work", "chapter-choice.json");
  await writeFile(
    path,
    JSON.stringify({ chapter: body.chapter, branch_id: body.branch_id, chosen_at: new Date().toISOString() }, null, 2),
  );
  return NextResponse.json({ ok: true });
}
