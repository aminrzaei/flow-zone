"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface HeaderProps {
  userName: string;
  userId: string;
  onNameChange: (name: string) => void;
  roomName?: string;
  onBack?: () => void;
}

export default function Header({
  userName,
  userId,
  onNameChange,
  roomName,
  onBack,
}: HeaderProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [newName, setNewName] = useState(userName);
  const [loading, setLoading] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleChangeName = async () => {
    if (!newName.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/user/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim() }),
      });
      if (res.ok) {
        const user = await res.json();
        onNameChange(user.name);
        setShowDialog(false);
        toast.success("نام شما با موفقیت تغییر کرد.");
      }
    } catch {
      toast.error("خطا در تغییر نام.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 grid grid-cols-3 items-center">
          {/* Right side (RTL start) */}
          <div className="flex items-center gap-3">
            {onBack ? (
              <button
                onClick={onBack}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                → بازگشت
              </button>
            ) : (
              <>
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-sm">🎯</span>
                </div>
                <div>
                  <h1 className="text-sm font-bold tracking-tight">
                    The Flow Zone
                  </h1>
                  <p className="text-[11px] text-muted-foreground">
                    منطقه تمرکز عمیق
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Center */}
          <div className="text-center">
            {roomName ? (
              <h1 className="text-sm font-bold tracking-tight">{roomName}</h1>
            ) : null}
          </div>

          {/* Left side (RTL end) */}
          <div className="flex items-center gap-3 justify-end">
            <button
              onClick={() => {
                setNewName(userName);
                setShowDialog(true);
              }}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              سلام،{" "}
              <span className="font-semibold text-foreground">{userName}</span>
            </button>
            {mounted && (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all cursor-pointer"
              >
                {theme === "dark" ? (
                  <Sun className="size-4" />
                ) : (
                  <Moon className="size-4" />
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تغییر نام</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="نام جدید خود را وارد کنید"
              onKeyDown={(e) => e.key === "Enter" && handleChangeName()}
            />
          </div>
          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              انصراف
            </Button>
            <Button
              onClick={handleChangeName}
              disabled={loading || !newName.trim()}
            >
              {loading ? "..." : "ذخیره"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
