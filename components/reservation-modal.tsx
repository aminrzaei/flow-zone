"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ROOMS, TIME_SLOTS, PERSIAN_DAYS } from "@/lib/constants";
import { toPersianNumeral, formatPersianDate } from "@/lib/utils";

interface ReservationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roomId: string;
  date: string;
  dayIndex: number;
  slotIndex: number;
  seatIndex: number;
  onConfirm: () => void;
  loading: boolean;
}

export default function ReservationModal({
  open,
  onOpenChange,
  roomId,
  date,
  dayIndex,
  slotIndex,
  seatIndex,
  onConfirm,
  loading,
}: ReservationModalProps) {
  const room = ROOMS.find((r) => r.id === roomId);
  const slot = TIME_SLOTS.find((s) => s.index === slotIndex);

  if (!room || !slot) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <DialogHeader>
              <DialogTitle className="text-lg">تایید رزرو</DialogTitle>
            </DialogHeader>

            <div className="py-4 space-y-3">
              <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">اتاق</span>
                  <span className="font-medium">{room.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">روز</span>
                  <span className="font-medium">{PERSIAN_DAYS[dayIndex]}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">تاریخ</span>
                  <span className="font-medium">{formatPersianDate(date)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ساعت</span>
                  <span className="font-medium" dir="ltr">
                    {toPersianNumeral(slot.startHour)}:۰۰ - {toPersianNumeral(slot.endHour)}:۰۰
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">صندلی</span>
                  <span className="font-medium">{toPersianNumeral(seatIndex + 1)}</span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-xs text-amber-800 font-medium mb-1">
                  🤫 یادآوری قوانین
                </p>
                <p className="text-[11px] text-amber-700 leading-relaxed">
                  سکوت مطلق • بدون تماس و جلسه • حداکثر ۲ ساعت • فقط کد بزنید
                </p>
              </div>
            </div>

            <DialogFooter className="gap-3">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                انصراف
              </Button>
              <Button
                onClick={onConfirm}
                disabled={loading}
                className="active:scale-[0.97] transition-transform"
              >
                {loading ? "..." : "تایید رزرو"}
              </Button>
            </DialogFooter>
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
