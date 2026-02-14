"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Header from "@/components/header";
import WeeklySchedule from "@/components/weekly-schedule";
import { ROOMS } from "@/lib/constants";

export default function RoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = use(params);
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [checking, setChecking] = useState(true);

  const room = ROOMS.find((r) => r.id === roomId);

  useEffect(() => {
    const storedId = localStorage.getItem("flow-zone-user-id");
    const storedName = localStorage.getItem("flow-zone-user-name");

    if (storedId && storedName) {
      fetch(`/api/user/${storedId}`)
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error("User not found");
        })
        .then((user) => {
          setUserId(user.id);
          setUserName(user.name);
          localStorage.setItem("flow-zone-user-name", user.name);
        })
        .catch(() => {
          localStorage.removeItem("flow-zone-user-id");
          localStorage.removeItem("flow-zone-user-name");
          router.push("/");
        })
        .finally(() => setChecking(false));
    } else {
      router.push("/");
    }
  }, [router]);

  const handleNameChange = (name: string) => {
    setUserName(name);
    localStorage.setItem("flow-zone-user-name", name);
  };

  if (checking || !userId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"
        >
          <span className="text-xl">🎯</span>
        </motion.div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">اتاق یافت نشد.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        userName={userName}
        userId={userId}
        onNameChange={handleNameChange}
        roomName={room.name}
        onBack={() => router.push("/")}
      />

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Schedule */}
        <WeeklySchedule
          roomId={room.id}
          userId={userId}
          seats={room.seats}
        />
      </main>
    </div>
  );
}
