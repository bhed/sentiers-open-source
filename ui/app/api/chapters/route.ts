import { NextResponse } from "next/server";
import { listChapters, readChapter } from "@/lib/repo";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const slug = url.searchParams.get("slug");
  if (slug) {
    const ch = await readChapter(slug);
    if (!ch) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(ch);
  }
  const chapters = await listChapters();
  return NextResponse.json(chapters);
}
