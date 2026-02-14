import { NextRequest, NextResponse } from "next/server";
import cache from "@/lib/cache";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ reservationId: string }> }
) {
  try {
    const { reservationId } = await params;

    // reservationId format: roomId:date:slotIndex:seatIndex
    const reservationKey = `reservation:${reservationId}`;
    const data = cache.get<string>(reservationKey);

    if (!data) {
      return NextResponse.json(
        { error: "رزرو یافت نشد." },
        { status: 404 }
      );
    }

    const reservation = JSON.parse(data);

    // Verify ownership via userId header
    const userId = request.headers.get("x-user-id");
    if (!userId || reservation.userId !== userId) {
      return NextResponse.json(
        { error: "شما مجاز به لغو این رزرو نیستید." },
        { status: 403 }
      );
    }

    // Remove reservation
    cache.del(reservationKey);

    // Clean up user-day index
    const userDayKey = `user-day:${reservation.userId}:${reservation.date}`;
    const userDayData = cache.get<string>(userDayKey);
    if (userDayData) {
      const keys: string[] = JSON.parse(userDayData);
      const updated = keys.filter((k) => k !== reservationKey);
      if (updated.length > 0) {
        cache.set(userDayKey, JSON.stringify(updated));
      } else {
        cache.del(userDayKey);
      }
    }

    // Clean up room-date index
    const roomDateKey = `room-date:${reservation.roomId}:${reservation.date}`;
    const roomDateData = cache.get<string>(roomDateKey);
    if (roomDateData) {
      const keys: string[] = JSON.parse(roomDateData);
      const updated = keys.filter((k) => k !== reservationKey);
      if (updated.length > 0) {
        cache.set(roomDateKey, JSON.stringify(updated));
      } else {
        cache.del(roomDateKey);
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "خطایی رخ داد. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
