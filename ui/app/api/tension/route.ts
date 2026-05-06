import { NextResponse } from "next/server";
import { readTension } from "@/lib/repo";

export async function GET() {
  const tension = await readTension();
  return NextResponse.json(tension);
}
