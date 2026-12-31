"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Art from "./Art";
import { GONG_BEATS, playGong, playHorn, playCrackers } from "@/lib/sound";

const inView = (el) => {
  const box = el.getBoundingClientRect();
  return box.bottom > 80 && box.top < innerHeight - 80;
};

const GONG_WORDS = ["Keng!", "Keng keng!", "KENGGG! 🎉"];

export function Opening() {
  const [hits, setHits] = useState(0);
  const [muted, setMuted] = useState(false);
  const [beat, setBeat] = useState(0);
  const banner = useRef(null);
  const gong = useRef(null);
  const opened = useRef(false);
  const timers = useRef([]);
  const soundUntil = useRef(0);

  const strike = useCallback(() => {
    if (Date.now() < soundUntil.current) return; // đang kêu dở thì không chồng thêm
    // Trình duyệt chỉ cho phát tiếng sau khi khách đã chạm vào trang.
    const allowed = navigator.userActivation?.hasBeenActive ?? true;
    if (allowed) {
      playGong(0.18); // chờ dùi chạm mặt chiêng
      soundUntil.current = Date.now() + 2000;
    }
    setMuted(!allowed);
    opened.current = true;
    setHits((n) => n + 1);
    timers.current.forEach(clearTimeout);
    setBeat(0);
    timers.current = GONG_BEATS.slice(1).map((time, i) =>
      setTimeout(() => {
        setBeat(i + 1);
        setHits((n) => n + 1);
      }, time * 1000)
    );
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Kéo xuống là chiêng tự gõ và tranh mở, chỉ một lần.
  useEffect(() => {
    const onScroll = () => {
      if (!opened.current && scrollY > 20 && inView(banner.current)) strike();
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [strike]);

  // Chưa phát được tiếng thì gõ lại ở cú chạm đầu tiên.
  useEffect(() => {
    if (!muted) return;
    const unlock = (e) => {
      setMuted(false);
      // Chạm đúng vào chiêng thì nút chiêng tự gõ, khỏi gõ hai lần.
      if (!gong.current.contains(e.target) && inView(banner.current)) strike();
    };
    addEventListener("pointerup", unlock, { once: true });
    addEventListener("keydown", unlock, { once: true });
    return () => {
      removeEventListener("pointerup", unlock);
      removeEventListener("keydown", unlock);
    };
  }, [muted, strike]);

  return (
    <>
      <div ref={banner} className={`scroll-banner ${hits ? "open" : ""}`}>
        <span className="rod" />
        <div className="paper">
          <div className="couple">
            <Art name="cat" />
            <b className="hy">囍</b>
            <Art name="goat" />
          </div>
        </div>
        <span className="rod" />
      </div>
      <button ref={gong} className="gong" onClick={strike} aria-label="Gõ chiêng">
        <span key={hits} className={hits ? "struck" : ""}>
          <i className="disc" />
          <i className="mallet" />
          {hits > 0 && <b className="boong" style={{ fontSize: `${1.2 + beat * 0.3}rem` }}>{GONG_WORDS[beat]}</b>}
        </span>
      </button>
      <p aria-live="polite">
        {muted ? "🔇 Chạm vào màn hình để nghe tiếng chiêng" : hits ? "Chạm chiêng để gõ tiếp cho vui" : "Kéo xuống hoặc gõ chiêng để mở tranh"}
      </p>
    </>
  );
}

const OFFERS = [
  ["🐟 Cá rô", "Dê Hồng nhăn mũi: “Tanh quá! Anh mang về mà ăn.”", false],
  ["🐦 Chim sẻ", "Dê Hồng hoảng hồn: “Thả nó ra ngay!”", false],
  ["🥬 Rổ rau muống", "Dê Hồng sáng mắt: “Ơ, anh cũng biết điều đấy.” Đổ rồi!", true],
];

export function Courting() {
  const [pick, setPick] = useState(null);
  return (
    <>
      <div className="couple">
        <Art name="cat" />
        <b className="hy">{pick === 2 ? "💞" : "❓"}</b>
        <Art name="goat" />
      </div>
      <p>Mèo Minh muốn làm quen Dê Hồng. Bạn khuyên Mèo mang gì đi?</p>
      <div className="row">
        {OFFERS.map(([label], i) => (
          <button key={label} className={`btn ghost ${pick === i ? "picked" : ""}`} onClick={() => setPick(i)}>
            {label}
          </button>
        ))}
      </div>
      {pick !== null && (
        <p className={`bubble ${OFFERS[pick][2] ? "good" : ""}`} key={pick}>
          {OFFERS[pick][1]}
        </p>
      )}
      {pick === 2 && <p>Từ đó Mèo tập ăn rau, mặt xanh như tàu lá mà vẫn khen ngon.</p>}
    </>
  );
}

const CHECKS = [
  ["Râu", "Râu dài, đều hai bên. Đạt!"],
  ["Tai", "Tai thính, vợ gọi là nghe. Đạt!"],
  ["Móng", "Đã cắt gọn, không cào sofa. Tạm đạt."],
  ["Đuôi", "Đuôi run lẩy bẩy. Biết sợ là tốt. Đạt!"],
];

export function Inspection() {
  const [done, setDone] = useState([]);
  const last = done[done.length - 1];
  return (
    <>
      <div className="couple">
        <Art name="cat" className="shiver" />
        <b className="hy">🌿</b>
        <Art name="goat" />
      </div>
      <p>Mèo run rẩy bưng trầu cau sang nhà Dê. Giúp họ nhà gái soi chàng rể:</p>
      <div className="row">
        {CHECKS.map(([label], i) => (
          <button
            key={label}
            className={`btn ghost ${done.includes(i) ? "picked" : ""}`}
            onClick={() => setDone([...done.filter((x) => x !== i), i])}
          >
            🔍 {label}
          </button>
        ))}
      </div>
      {last !== undefined && <p className="bubble" key={last}>{CHECKS[last][1]}</p>}
      {done.length === CHECKS.length && <p className="bubble good">Nhà gái gật đầu: “Thôi được, cho qua ngõ!” 🎉</p>}
    </>
  );
}

export function CatchRats() {
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(0);
  const [hole, setHole] = useState(-1);

  useEffect(() => {
    if (time <= 0) return;
    const t = setTimeout(() => setTime(time - 1), 1000);
    return () => clearTimeout(t);
  }, [time]);

  const playing = time > 0;
  useEffect(() => {
    if (!playing) return setHole(-1);
    const t = setInterval(() => setHole((h) => (h + 1 + Math.floor(Math.random() * 5)) % 6), 850);
    return () => clearInterval(t);
  }, [playing]);

  return (
    <>
      <p>Đàn chuột đội tráp mà cứ ăn vụng. Chạm vào chuột để bắt quả tang!</p>
      <div className="holes">
        {Array.from({ length: 6 }, (_, i) => (
          <button
            key={i}
            className="hole"
            aria-label={hole === i ? "Bắt chuột" : "Tráp lễ"}
            onPointerDown={() => {
              if (hole !== i) return;
              setScore((s) => s + 1);
              setHole(-1);
            }}
          >
            {hole === i ? <Art name="rat" /> : <span>🎁</span>}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        <b>Bắt được: {score}</b>
        {playing && ` · còn ${time}s`}
        {!playing && score > 0 && (score >= 10 ? " · Mèo cũng phải nể bạn!" : " · Tráp vơi một nửa rồi…")}
      </p>
      {!playing && (
        <button
          className="btn"
          onClick={() => {
            setScore(0);
            setTime(20);
          }}
        >
          🐭 Bắt đầu (20 giây)
        </button>
      )}
    </>
  );
}

export function Procession() {
  const ref = useRef(null);
  const [bang, setBang] = useState(0);

  // Đoàn rước tiến theo tay cuộn.
  useEffect(() => {
    const move = () => {
      const el = ref.current;
      const box = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
      const track = el.firstElementChild;
      track.style.transform = `translateX(${-progress * Math.max(0, track.scrollWidth - el.clientWidth)}px)`;
    };
    move();
    addEventListener("scroll", move, { passive: true });
    addEventListener("resize", move);
    return () => {
      removeEventListener("scroll", move);
      removeEventListener("resize", move);
    };
  }, []);

  return (
    <>
      <div className="parade" ref={ref}>
        <div className="track">
          <span className="walker">🚩<Art name="rat" /></span>
          <span className="walker">🎺<Art name="rat" /></span>
          <span className="walker">🥁<Art name="pig" /></span>
          <span className="walker">🐎<Art name="cat" /></span>
          <span className="walker palanquin">👰<Art name="goat" /></span>
          <span className="walker">🎁<Art name="rat" /></span>
          <span className="walker">🧧<Art name="rat" /></span>
        </div>
        {bang > 0 && (
          <div className="confetti" key={bang} aria-hidden="true">
            {Array.from({ length: 36 }, (_, i) => (
              <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.07}s` }}>
                {["🧨", "🌸", "✨", "🎊"][i % 4]}
              </i>
            ))}
          </div>
        )}
      </div>
      <p>Cuộn lên xuống để đoàn rước đi.</p>
      <div className="row">
        <button className="btn" onClick={playHorn}>🎺 Thổi kèn</button>
        <button
          className="btn"
          onClick={() => {
            playCrackers();
            setBang(bang + 1);
          }}
        >
          🧨 Đốt pháo
        </button>
      </div>
    </>
  );
}
