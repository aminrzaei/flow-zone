"use client";

import { motion } from "framer-motion";
import { Reservation } from "@/lib/types";
import { toPersianNumeral } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface SeatCellProps {
  seatIndex: number;
  reservation: Reservation | null;
  isOwn: boolean;
  isPast: boolean;
  onReserve: () => void;
  onCancel: () => void;
}

export default function SeatCell({
  seatIndex,
  reservation,
  isOwn,
  isPast,
  onReserve,
  onCancel,
}: SeatCellProps) {
  const isReserved = !!reservation;
  const available = !isReserved && !isPast;

  if (isPast && !isReserved) {
    return (
      <div className="w-full h-7 rounded-md bg-muted/30 dark:bg-muted/50 flex items-center justify-center">
        <span className="text-[10px] text-muted-foreground/40 dark:text-muted-foreground/70">
          {toPersianNumeral(seatIndex + 1)}
        </span>
      </div>
    );
  }

  if (isOwn) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            onClick={onCancel}
            className="w-full h-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center
                       relative group cursor-pointer transition-all duration-200 hover:brightness-110"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-[10px] font-medium group-hover:opacity-0 transition-opacity truncate px-1">
              {reservation!.userName.length > 4
                ? reservation!.userName.slice(0, 4) + "…"
                : reservation!.userName}
            </span>
            <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px]">
              ✕
            </span>
          </motion.button>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          لغو رزرو
        </TooltipContent>
      </Tooltip>
    );
  }

  if (isReserved) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="w-full h-7 rounded-md bg-muted flex items-center justify-center">
            <span className="text-[10px] text-muted-foreground truncate px-1">
              {reservation!.userName.length > 4
                ? reservation!.userName.slice(0, 4) + "…"
                : reservation!.userName}
            </span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          رزرو شده توسط {reservation!.userName}
        </TooltipContent>
      </Tooltip>
    );
  }

  if (available) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.button
            onClick={onReserve}
            className="w-full h-7 rounded-md border border-dashed border-border dark:border-muted-foreground/30
                       hover:border-primary hover:bg-primary/5 dark:hover:bg-primary/10
                       flex items-center justify-center cursor-pointer transition-all duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-[10px] text-muted-foreground/60 dark:text-muted-foreground">
              {toPersianNumeral(seatIndex + 1)}
            </span>
          </motion.button>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          رزرو صندلی {toPersianNumeral(seatIndex + 1)}
        </TooltipContent>
      </Tooltip>
    );
  }

  return null;
}
