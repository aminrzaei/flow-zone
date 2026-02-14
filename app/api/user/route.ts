import { NextRequest, NextResponse } from "next/server";
import cache from "@/lib/cache";
import { User } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { name } = await request.json();

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "لطفاً نام خود را وارد کنید." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const user: User = {
      id,
      name: name.trim(),
      createdAt: new Date().toISOString(),
    };

    cache.set(`user:${id}`, JSON.stringify(user));

    return NextResponse.json(user, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "خطایی رخ داد. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
