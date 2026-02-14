import { NextRequest, NextResponse } from "next/server";
import cache from "@/lib/cache";
import { User } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = cache.get<string>(`user:${id}`);

  if (!data) {
    return NextResponse.json(
      { error: "کاربر یافت نشد." },
      { status: 404 }
    );
  }

  const user: User = JSON.parse(data);
  return NextResponse.json(user);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = cache.get<string>(`user:${id}`);

  if (!data) {
    return NextResponse.json(
      { error: "کاربر یافت نشد." },
      { status: 404 }
    );
  }

  const { name } = await request.json();
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json(
      { error: "لطفاً نام خود را وارد کنید." },
      { status: 400 }
    );
  }

  const user: User = JSON.parse(data);
  user.name = name.trim();
  cache.set(`user:${id}`, JSON.stringify(user));

  // Update userName in all active reservations for this user
  const allKeys = cache.keys();
  for (const key of allKeys) {
    if (key.startsWith("reservation:")) {
      const resData = cache.get<string>(key);
      if (resData) {
        const reservation = JSON.parse(resData);
        if (reservation.userId === id) {
          reservation.userName = user.name;
          cache.set(key, JSON.stringify(reservation));
        }
      }
    }
  }

  return NextResponse.json(user);
}
