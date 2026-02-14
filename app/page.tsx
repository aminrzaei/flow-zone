"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import OnboardingModal from "@/components/onboarding-modal";
import Header from "@/components/header";
import RoomCard from "@/components/room-card";
import { ROOMS } from "@/lib/constants";

export default function HomePage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const storedId = localStorage.getItem("flow-zone-user-id");
    const storedName = localStorage.getItem("flow-zone-user-name");

    if (storedId && storedName) {
      // Verify user still exists in cache
      fetch(`/api/user/${storedId}`)
        .then((res) => {
          if (res.ok) {
            return res.json();
          }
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
        })
        .finally(() => setChecking(false));
    } else {
      setChecking(false);
    }
  }, []);

  const handleOnboardingComplete = (id: string, name: string) => {
    setUserId(id);
    setUserName(name);
  };

  const handleNameChange = (name: string) => {
    setUserName(name);
    localStorage.setItem("flow-zone-user-name", name);
  };

  if (checking) {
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

  if (!userId) {
    return <OnboardingModal onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen">
      <Header
        userName={userName}
        userId={userId}
        onNameChange={handleNameChange}
      />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h2 className="text-lg font-bold mb-1">انتخاب اتاق</h2>
          <p className="text-sm text-muted-foreground">
            اتاق مورد نظر خود را برای رزرو انتخاب کنید
          </p>
        </motion.div>

        <div className="space-y-4">
          {ROOMS.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </main>
    </div>
  );
}
