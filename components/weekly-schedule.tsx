"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import useSWR from "swr";
import { Reservation } from "@/lib/types";
import { TIME_SLOTS, PERSIAN_DAYS } from "@/lib/constants";
import {
  toPersianNumeral,
  formatPersianDate,
  getWeekDates,
  isSlotInPast,
  isToday,
  isCurrentSlot,
  isWeekend,
} from "@/lib/utils";
import { Loader2 } from "lucide-react";
import SeatCell from "./seat-cell";
import ReservationModal from "./reservation-modal";
import CancelModal from "./cancel-modal";
import { toast } from "sonner";

interface WeeklyScheduleProps {
  roomId: string;
  userId: string;
  seats: number;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function WeeklySchedule({
  roomId,
  userId,
  seats,
}: WeeklyScheduleProps) {
  const weekDates = getWeekDates();

  const { data, error, isLoading: swrLoading, mutate } = useSWR(
    `/api/rooms/${roomId}/schedule?week=${weekDates[0]}`,
    fetcher,
    { refreshInterval: 12000 },
  );

  const isLoading = swrLoading || !data?.schedule;

  const todayRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isLoading && todayRef.current) {
      const el = todayRef.current;
      const y = el.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, [isLoading]);

  // Reserve modal state
  const [reserveModal, setReserveModal] = useState<{
    open: boolean;
    date: string;
    dayIndex: number;
    slotIndex: number;
    seatIndex: number;
  }>({ open: false, date: "", dayIndex: 0, slotIndex: 0, seatIndex: 0 });
  const [reserveLoading, setReserveLoading] = useState(false);

  // Cancel modal state
  const [cancelModal, setCancelModal] = useState<{
    open: boolean;
    reservationId: string;
  }>({ open: false, reservationId: "" });
  const [cancelLoading, setCancelLoading] = useState(false);

  const handleReserve = useCallback(async () => {
    setReserveLoading(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          roomId,
          date: reserveModal.date,
          slotIndex: reserveModal.slotIndex,
          seatIndex: reserveModal.seatIndex,
        }),
      });

      if (res.ok) {
        toast.success("رزرو با موفقیت انجام شد!");
        setReserveModal((m) => ({ ...m, open: false }));
        mutate();
      } else {
        const data = await res.json();
        toast.error(data.error || "خطا در رزرو.");
      }
    } catch {
      toast.error("خطا در ارتباط با سرور.");
    } finally {
      setReserveLoading(false);
    }
  }, [userId, roomId, reserveModal, mutate]);

  const handleCancel = useCallback(async () => {
    setCancelLoading(true);
    try {
      const res = await fetch(
        `/api/reservations/${encodeURIComponent(cancelModal.reservationId)}`,
        {
          method: "DELETE",
          headers: { "x-user-id": userId },
        },
      );

      if (res.ok) {
        toast.success("رزرو با موفقیت لغو شد.");
        setCancelModal({ open: false, reservationId: "" });
        mutate();
      } else {
        const data = await res.json();
        toast.error(data.error || "خطا در لغو رزرو.");
      }
    } catch {
      toast.error("خطا در ارتباط با سرور.");
    } finally {
      setCancelLoading(false);
    }
  }, [userId, cancelModal, mutate]);

  if (error) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>خطا در بارگذاری برنامه هفتگی</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      {/* Desktop schedule */}
      <div className="hidden md:block overflow-x-auto">
        <div className="min-w-[700px] p-[5px]">
          {/* Header row */}
          <div className="grid grid-cols-8 gap-1 mb-1">
            <div className="p-2" />
            {weekDates.map((date, dayIdx) => {
              const today = isToday(date);
              const weekend = isWeekend(dayIdx);
              return (
                <div
                  key={date}
                  className={`p-2 text-center rounded-xl ${
                    today
                      ? "bg-primary/10 ring-1 ring-primary/20"
                      : weekend
                        ? "bg-red-500/10 ring-1 ring-red-500/20"
                        : "bg-card"
                  }`}
                >
                  <p
                    className={`text-sm font-semibold ${
                      today ? "text-primary" : weekend ? "text-red-500" : ""
                    }`}
                  >
                    {PERSIAN_DAYS[dayIdx]}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {formatPersianDate(date)}
                  </p>
                  {today && (
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mx-auto mt-1 animate-pulse" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Time slot rows */}
          {TIME_SLOTS.map((slot) => (
            <div key={slot.index} className="grid grid-cols-8 gap-1 mb-1">
              {/* Time label */}
              <div className="p-2 flex items-center justify-center">
                <span className="text-xs text-muted-foreground font-medium">
                  {slot.label}
                </span>
              </div>

              {/* Day cells */}
              {weekDates.map((date, dayIdx) => {
                const past = isSlotInPast(date, slot.endHour);
                const today = isToday(date);
                const weekend = isWeekend(dayIdx);
                const currentSlot = isCurrentSlot(
                  date,
                  slot.startHour,
                  slot.endHour,
                );

                return (
                  <div
                    key={`${date}-${slot.index}`}
                    className={`rounded-xl border p-1.5 ${
                      currentSlot
                        ? "border-primary bg-primary/[0.06] ring-1 ring-primary/30"
                        : today
                          ? "border-primary/20 bg-primary/[0.03]"
                          : weekend
                            ? "border-red-500/20 bg-red-500/[0.03]"
                            : "border-border bg-card"
                    } ${past ? "opacity-50" : ""}`}
                  >
                    <div className="space-y-1">
                      {Array.from({ length: seats }).map((_, seatIdx) => {
                        const reservation: Reservation | null =
                          data?.schedule?.[date]?.[slot.index]?.[seatIdx] ||
                          null;
                        const isOwn = reservation?.userId === userId;

                        return (
                          <SeatCell
                            key={seatIdx}
                            seatIndex={seatIdx}
                            reservation={reservation}
                            isOwn={isOwn}
                            isPast={past}
                            onReserve={() =>
                              setReserveModal({
                                open: true,
                                date,
                                dayIndex: dayIdx,
                                slotIndex: slot.index,
                                seatIndex: seatIdx,
                              })
                            }
                            onCancel={() =>
                              setCancelModal({
                                open: true,
                                reservationId: reservation?.id || "",
                              })
                            }
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile schedule - day by day */}
      <div className="md:hidden space-y-4">
        {weekDates.map((date, dayIdx) => {
          const today = isToday(date);
          const weekend = isWeekend(dayIdx);
          return (
            <div
              key={date}
              ref={today ? todayRef : undefined}
              className={`rounded-xl border p-4 ${
                today
                  ? "border-primary/30 bg-primary/[0.03]"
                  : weekend
                    ? "border-red-500/30 bg-red-500/[0.03]"
                    : "border-border bg-card"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      today ? "text-primary" : weekend ? "text-red-500" : ""
                    }`}
                  >
                    {PERSIAN_DAYS[dayIdx]}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {formatPersianDate(date)}
                  </p>
                </div>
                {today && (
                  <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                    امروز
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {TIME_SLOTS.map((slot) => {
                  const past = isSlotInPast(date, slot.endHour);
                  return (
                    <div
                      key={slot.index}
                      className={`flex items-center gap-3 ${past ? "opacity-40" : ""}`}
                    >
                      <span className="text-xs text-muted-foreground w-10 shrink-0 text-center">
                        {slot.label}
                      </span>
                      <div className="flex gap-1.5 flex-1">
                        {Array.from({ length: seats }).map((_, seatIdx) => {
                          const reservation: Reservation | null =
                            data?.schedule?.[date]?.[slot.index]?.[seatIdx] ||
                            null;
                          const isOwn = reservation?.userId === userId;

                          return (
                            <div key={seatIdx} className="flex-1">
                              <SeatCell
                                seatIndex={seatIdx}
                                reservation={reservation}
                                isOwn={isOwn}
                                isPast={past}
                                onReserve={() =>
                                  setReserveModal({
                                    open: true,
                                    date,
                                    dayIndex: dayIdx,
                                    slotIndex: slot.index,
                                    seatIndex: seatIdx,
                                  })
                                }
                                onCancel={() =>
                                  setCancelModal({
                                    open: true,
                                    reservationId: reservation?.id || "",
                                  })
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Last updated info */}
      {data && (
        <p className="text-[10px] text-muted-foreground text-center mt-4">
          آخرین بروزرسانی:{" "}
          {toPersianNumeral(new Date().toLocaleTimeString("fa-IR"))}
        </p>
      )}

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-3 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded border border-dashed border-border dark:border-muted-foreground/30" />
          <span>آزاد</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-muted" />
          <span>رزرو شده</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-primary" />
          <span>رزرو شما</span>
        </div>
      </div>

      {/* Modals */}
      <ReservationModal
        open={reserveModal.open}
        onOpenChange={(open) => setReserveModal((m) => ({ ...m, open }))}
        roomId={roomId}
        date={reserveModal.date}
        dayIndex={reserveModal.dayIndex}
        slotIndex={reserveModal.slotIndex}
        seatIndex={reserveModal.seatIndex}
        onConfirm={handleReserve}
        loading={reserveLoading}
      />

      <CancelModal
        open={cancelModal.open}
        onOpenChange={(open) => setCancelModal((m) => ({ ...m, open }))}
        onConfirm={handleCancel}
        loading={cancelLoading}
      />
    </>
  );
}
