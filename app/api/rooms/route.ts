import { NextResponse } from "next/server";
import { ROOMS } from "@/lib/constants";

export async function GET() {
  return NextResponse.json(ROOMS);
}
