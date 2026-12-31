"use client";
import { useEffect, useRef, useState } from "react";
import { CONFIG, CHAPTERS } from "@/lib/config";
import { useEntries } from "@/lib/client";
import { fx, cheer } from "@/lib/sound";
import Burst from "./Burst";

// Câu hô khi khách tới mỗi hồi. Hồi 1 đã có chiêng.
const SHOUTS = {
  "tim-hieu": "Hoan hô! 👏",
  "dam-ngo": "Dô ta! 🎉",
  "an-hoi": "Yeahhh! 🥳",
  "ruoc-dau": "Rước dâu nào! 🎊",
  "tiec-cuoi": "Dzô! Dzô! 🍻",
  "xuan-moi": "Chúc mừng năm mới! 🎆",
};
let lastCheer = 0; // cuộn nhanh qua nhiều hồi thì không reo chồng lên nhau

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
          seen.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  // Hồi lên tới quá nửa màn hình thì cả làng hoan hô, mỗi hồi một lần.
  const [cheered, setCheered] = useState(false);
  useEffect(() => {
    if (!SHOUTS[id]) return;
    const reached = new IntersectionObserver(
      ([entry]) => {
        // Khách chưa chạm trang thì chưa phát được tiếng, để dành lần sau.
        const allowed = navigator.userActivation?.hasBeenActive ?? true;
        if (!entry.isIntersecting || !allowed || Date.now() - lastCheer < 1200) return;
        lastCheer = Date.now();
        cheer(number);
        setCheered(true);
        reached.disconnect();
      },
      { rootMargin: "0px 0px -45% 0px" }
    );
    reached.observe(ref.current);
    return () => reached.disconnect();
  }, [id, number]);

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
      {cheered && (
        <>
          <Burst icons={["👏", "🎉", "🎊", "🌸", "✨"]} />
          <b className="shout">{SHOUTS[id]}</b>
        </>
      )}
    </section>
  );
}
