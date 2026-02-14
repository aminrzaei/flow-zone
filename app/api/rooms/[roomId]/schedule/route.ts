import { NextRequest, NextResponse } from "next/server";
import cache from "@/lib/cache";
import { ROOMS, TIME_SLOTS } from "@/lib/constants";
import { Reservation } from "@/lib/types";
import { getWeekDates } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await params;
  const room = ROOMS.find((r) => r.id === roomId);

  if (!room) {
    return NextResponse.json(
      { error: "اتاق یافت نشد." },
      { status: 404 }
    );
  }

  const { searchParams } = new URL(request.url);
  const weekParam = searchParams.get("week") || undefined;
  const weekDates = getWeekDates(weekParam);

  const schedule: Record<string, Record<number, (Reservation | null)[]>> = {};

  for (const date of weekDates) {
    schedule[date] = {};
    for (const slot of TIME_SLOTS) {
      const seats: (Reservation | null)[] = [];
      for (let seatIdx = 0; seatIdx < room.seats; seatIdx++) {
        const key = `reservation:${roomId}:${date}:${slot.index}:${seatIdx}`;
        const data = cache.get<string>(key);
        if (data) {
          seats.push(JSON.parse(data));
        } else {
          seats.push(null);
        }
      }
      schedule[date][slot.index] = seats;
    }
  }

  return NextResponse.json({
    roomId,
    weekDates,
    schedule,
  });
}
