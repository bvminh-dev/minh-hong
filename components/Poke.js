"use client";
import Art from "./Art";
import { fx } from "@/lib/sound";

// Nhân vật chạm vào được: kêu, rung và nhảy lên.
export default function Poke({ name, sound, className }) {
  return (
    <button
      type="button"
      className="poke"
      aria-label="Chọc cho kêu"
      onClick={(e) => {
        fx(sound, 40);
        e.currentTarget.animate(
          [{ transform: "none" }, { transform: "translateY(-18px) rotate(-7deg) scale(1.08)" }, { transform: "rotate(5deg)" }, { transform: "none" }],
          { duration: 450 }
        );
      }}
    >
      <Art name={name} className={className} />
    </button>
  );
}
