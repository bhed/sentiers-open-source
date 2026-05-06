import { NextResponse } from "next/server";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { REPO_ROOT, readNarrativeTree } from "@/lib/repo";

export async function GET() {
  const tree = await readNarrativeTree();
  return NextResponse.json(tree);
}

export async function POST(req: Request) {
  const body = (await req.json()) as { action: string; target_chapter?: number };

  if (body.action === "rewind" && typeof body.target_chapter === "number") {
    const path = join(REPO_ROOT, ".work", "rewind-request.json");
    await writeFile(
      path,
      JSON.stringify(
        { target_chapter: body.target_chapter, requested_at: new Date().toISOString() },
        null,
        2,
      ),
    );
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "unknown action" }, { status: 400 });
}
