"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface CancelModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  loading: boolean;
}

export default function CancelModal({
  open,
  onOpenChange,
  onConfirm,
  loading,
}: CancelModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm" dir="rtl">
        <DialogHeader>
          <DialogTitle>لغو رزرو</DialogTitle>
          <DialogDescription className="pt-2 text-sm">
            آیا مطمئنید می‌خواهید رزرو خود را لغو کنید؟
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-3 pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            انصراف
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={loading}
            className="active:scale-[0.97] transition-transform"
          >
            {loading ? "..." : "بله، لغو کن"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
