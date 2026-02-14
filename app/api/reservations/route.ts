import { NextRequest, NextResponse } from "next/server";
import cache from "@/lib/cache";
import { ROOMS, TIME_SLOTS } from "@/lib/constants";
import { Reservation } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { userId, roomId, date, slotIndex, seatIndex } =
      await request.json();

    // Validate room
    const room = ROOMS.find((r) => r.id === roomId);
    if (!room) {
      return NextResponse.json(
        { error: "اتاق یافت نشد." },
        { status: 404 }
      );
    }

    // Validate slot
    const slot = TIME_SLOTS.find((s) => s.index === slotIndex);
    if (!slot) {
      return NextResponse.json(
        { error: "بازه زمانی نامعتبر است." },
        { status: 400 }
      );
    }

    // Validate seat
    if (seatIndex < 0 || seatIndex >= room.seats) {
      return NextResponse.json(
        { error: "شماره صندلی نامعتبر است." },
        { status: 400 }
      );
    }

    // Validate user
    const userData = cache.get<string>(`user:${userId}`);
    if (!userData) {
      return NextResponse.json(
        { error: "کاربر یافت نشد. لطفاً دوباره وارد شوید." },
        { status: 404 }
      );
    }
    const user = JSON.parse(userData);

    // Check if slot is in the past
    const now = new Date();
    const slotDate = new Date(date + "T00:00:00");
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    if (slotDate < today) {
      return NextResponse.json(
        { error: "امکان رزرو برای روزهای گذشته وجود ندارد." },
        { status: 400 }
      );
    }
    if (
      slotDate.getTime() === today.getTime() &&
      now.getHours() >= slot.endHour
    ) {
      return NextResponse.json(
        { error: "این بازه زمانی گذشته است." },
        { status: 400 }
      );
    }

    // Check if seat is already taken
    const reservationKey = `reservation:${roomId}:${date}:${slotIndex}:${seatIndex}`;
    if (cache.get(reservationKey)) {
      return NextResponse.json(
        { error: "این صندلی قبلاً رزرو شده است." },
        { status: 409 }
      );
    }

    // Check max 1 slot per user per day (2 hours limit)
    const userDayKey = `user-day:${userId}:${date}`;
    const existingKeys = cache.get<string>(userDayKey);
    const existingReservationKeys: string[] = existingKeys
      ? JSON.parse(existingKeys)
      : [];

    // Filter out any expired keys
    const activeKeys = existingReservationKeys.filter((k) => cache.get(k));

    if (activeKeys.length > 0) {
      return NextResponse.json(
        {
          error:
            "شما قبلاً یک رزرو برای این روز دارید. هر کاربر فقط مجاز به ۲ ساعت رزرو در روز است.",
        },
        { status: 409 }
      );
    }

    // Create reservation
    const reservation: Reservation = {
      id: `${roomId}:${date}:${slotIndex}:${seatIndex}`,
      userId,
      userName: user.name,
      roomId,
      date,
      slotIndex,
      seatIndex,
      createdAt: new Date().toISOString(),
    };

    cache.set(reservationKey, JSON.stringify(reservation));

    // Update user-day index
    activeKeys.push(reservationKey);
    cache.set(userDayKey, JSON.stringify(activeKeys));

    // Update room-date index
    const roomDateKey = `room-date:${roomId}:${date}`;
    const roomDateData = cache.get<string>(roomDateKey);
    const roomDateKeys: string[] = roomDateData
      ? JSON.parse(roomDateData)
      : [];
    roomDateKeys.push(reservationKey);
    cache.set(roomDateKey, JSON.stringify(roomDateKeys));

    return NextResponse.json(reservation, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "خطایی رخ داد. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
