"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface OnboardingModalProps {
  onComplete: (userId: string, userName: string) => void;
}

export default function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("لطفاً نام خود را وارد کنید.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });

      if (res.ok) {
        const user = await res.json();
        localStorage.setItem("flow-zone-user-id", user.id);
        localStorage.setItem("flow-zone-user-name", user.name);
        onComplete(user.id, user.name);
      } else {
        const data = await res.json();
        setError(data.error || "خطایی رخ داد.");
      }
    } catch {
      setError("خطا در ارتباط با سرور.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="bg-card border border-border rounded-2xl shadow-xl p-8 w-full max-w-sm mx-4"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
              className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4"
            >
              <span className="text-3xl">🎯</span>
            </motion.div>
            <h1 className="text-xl font-bold mb-1">The Flow Zone</h1>
            <p className="text-sm text-muted-foreground">
              منطقه تمرکز عمیق و سکوت مطلق
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">نام شما</label>
              <Input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="مثلاً: محمد"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                autoFocus
                className="text-center"
              />
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-destructive mt-2"
                >
                  {error}
                </motion.p>
              )}
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading || !name.trim()}
              className="w-full active:scale-[0.97] transition-transform"
            >
              {loading ? "..." : "ورود به فضای تمرکز"}
            </Button>
          </div>

          <p className="text-[11px] text-muted-foreground text-center mt-6">
            Tech Department • Productivity First
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
