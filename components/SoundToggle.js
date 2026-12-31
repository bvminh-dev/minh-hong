"use client";
import { useEffect, useState } from "react";
import { fx, isMuted, setMuted } from "@/lib/sound";

export default function SoundToggle() {
  const [off, setOff] = useState(false);
  useEffect(() => setOff(isMuted()), []);
  return (
    <button
      className="sound-toggle"
      aria-label={off ? "Bật tiếng" : "Tắt tiếng"}
      onClick={() => {
        setMuted(!off);
        setOff(!off);
        if (off) fx("ting");
      }}
    >
      {off ? "🔇" : "🔊"}
    </button>
  );
}
