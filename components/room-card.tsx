"use client";

import { motion } from "framer-motion";
import { Room } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface RoomCardProps {
  room: Room;
}

export default function RoomCard({ room }: RoomCardProps) {
  const router = useRouter();
  const [showRules, setShowRules] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-lg mx-auto"
    >
      <div
        onClick={() => router.push(`/room/${room.id}`)}
        className="bg-card border border-border rounded-2xl p-6 cursor-pointer
                   hover:shadow-lg hover:scale-[1.02] transition-all duration-200
                   group"
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold">{room.name}</h2>
            <p className="text-sm text-muted-foreground mt-1">{room.subtitle}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center
                         group-hover:bg-primary/20 transition-colors">
            <span className="text-lg">🎯</span>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowRules(!showRules);
          }}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors mb-3 cursor-pointer"
        >
          {showRules ? "بستن قوانین ▲" : "مشاهده قوانین ▼"}
        </button>

        {showRules && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 mb-4"
          >
            {room.rules.map((rule, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex gap-3 items-start"
              >
                <span className="text-lg mt-0.5">{rule.icon}</span>
                <div>
                  <p className="text-sm font-medium">{rule.title}</p>
                  <p className="text-xs text-muted-foreground">{rule.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <span className="text-xs text-muted-foreground">{room.footer}</span>
          <span className="text-xs text-primary font-medium group-hover:translate-x-[-4px] transition-transform">
            رزرو صندلی ←
          </span>
        </div>
      </div>
    </motion.div>
  );
}
