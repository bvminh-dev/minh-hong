"use client";
import { useEffect, useRef, useState } from "react";
import { CONFIG, CHAPTERS } from "@/lib/config";
import { useEntries } from "@/lib/client";
import { fx } from "@/lib/sound";

function Countdown({ id }) {
  const date = CONFIG.dates[id];
  const [text, setText] = useState("");
  useEffect(() => {
    if (!date) return setText("🖌️ Tranh đang vẽ, chờ ngày lành");
    const tick = () => {
      const left = new Date(date) - Date.now();
      if (left <= -86400000) return setText("🎉 Đã xong lễ");
      if (left <= 0) return setText("🎊 Chính là hôm nay!");
      const d = Math.floor(left / 86400000);
      const h = Math.floor((left / 3600000) % 24);
      const m = Math.floor((left / 60000) % 60);
      const s = Math.floor((left / 1000) % 60);
      setText(`⏳ Còn ${d} ngày ${h} giờ ${m} phút ${s} giây`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [date]);
  return <p className="badge">{text || "…"}</p>;
}

// Ảnh thật do chủ tiệc đăng cho từng lễ.
function Diary({ id }) {
  const { list } = useEntries(`type=photo&chapter=${id}`);
  if (!list?.length) return null;
  return (
    <div className="diary">
      {list.map((p) => (
        <a key={p.id} href={p.url} target="_blank" rel="noreferrer">
          <img src={p.url} alt={`Ảnh ${CHAPTERS[id]}`} loading="lazy" />
        </a>
      ))}
    </div>
  );
}

export default function Chapter({ id, number, mc, countdown, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("shown");
          fx("swish");
          seen.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <section id={id} ref={ref} className="chapter">
      <p className="chapter-no">Hồi {number}</p>
      <h2>{CHAPTERS[id]}</h2>
      {countdown && <Countdown id={id} />}
      {mc && (
        <button type="button" className="mc" onClick={() => fx("oink", [40, 60, 40])}>
          🐷 “{mc}”
        </button>
      )}
      {children}
      <Diary id={id} />
    </section>
  );
}
