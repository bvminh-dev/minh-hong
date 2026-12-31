"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Art from "./Art";
import Burst from "./Burst";
import Poke from "./Poke";
import { OPEN_EVENT } from "./Cover";
import { GONG_BEATS, gongSound, isMuted, vibrate, fx, shake, cheer } from "@/lib/sound";

const GONG_WORDS = ["Keng!", "Keng keng!", "KENGGG! 🎉"];

let unrolled = false; // đã mở một lần thì quay lại trang chủ vẫn để mở

export function Opening() {
  const [open, setOpen] = useState(() => unrolled);
  const [hits, setHits] = useState(0);
  const [beat, setBeat] = useState(0);
  const frame = useRef(0);
  const busyUntil = useRef(0);

  const strike = useCallback(() => {
    if (Date.now() < busyUntil.current) return; // đang kêu dở thì không chồng thêm
    busyUntil.current = Date.now() + 2000;
    unrolled = true;
    setOpen(true);

    // Dùi và chữ chạy theo đúng thời gian của tiếng đang phát, loa khởi động chậm thì hình cũng chờ.
    const follow = (clock) => {
      let next = 0;
      const tick = () => {
        while (next < GONG_BEATS.length && clock() >= GONG_BEATS[next]) {
          vibrate(next === GONG_BEATS.length - 1 ? 150 : 40);
          setBeat(next++);
          setHits((n) => n + 1);
        }
        if (next < GONG_BEATS.length) frame.current = requestAnimationFrame(tick);
      };
      cancelAnimationFrame(frame.current);
      tick();
    };

    const sound = gongSound();
    sound.currentTime = 0;
    sound.muted = isMuted();
    // play() phải được gọi ngay trong cú chạm.
    sound.play().then(
      () => follow(() => sound.currentTime),
      () => {
        const start = performance.now(); // bị chặn tiếng thì vẫn gõ bằng hình
        follow(() => (performance.now() - start) / 1000);
      }
    );
  }, []);

  useEffect(() => {
    gongSound(); // tải sẵn file chiêng
    return () => cancelAnimationFrame(frame.current);
  }, []);

  // Mở bìa thiệp là chiêng tự gõ, tranh tự bung.
  useEffect(() => {
    let timer;
    const welcome = () => {
      strike();
      timer = setTimeout(cheer, 1800); // chiêng xong thì cả làng reo
    };
    addEventListener(OPEN_EVENT, welcome);
    return () => {
      removeEventListener(OPEN_EVENT, welcome);
      clearTimeout(timer);
    };
  }, [strike]);

  return (
    <>
      <div className={`scroll-banner ${open ? "open" : ""}`}>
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
      <button className="gong" onClick={strike} aria-label="Gõ chiêng">
        <span key={hits} className={hits ? "struck" : ""}>
          <i className="disc" />
          <i className="mallet" />
          {hits > 0 && <b className="boong" style={{ fontSize: `${1.2 + beat * 0.3}rem` }}>{GONG_WORDS[beat]}</b>}
        </span>
      </button>
      <p>Chạm chiêng để gõ tiếp cho vui</p>
    </>
  );
}

const OFFERS = [
  ["🐟 Cá rô", "Dê Hồng nhăn mũi: “Tanh quá! Anh mang về mà ăn.”", false, "nope", 150],
  ["🐦 Chim sẻ", "Dê Hồng hoảng hồn: “Thả nó ra ngay!”", false, "chirp", [40, 40, 40, 40, 40]],
  ["🥬 Rổ rau muống", "Dê Hồng sáng mắt: “Ơ, anh cũng biết điều đấy.” Đổ rồi!", true, "happy", [60, 40, 60, 40, 200]],
];

export function Courting() {
  const [pick, setPick] = useState(null);
  return (
    <>
      {pick === 2 && <Burst icons={["💞", "🌸", "🥬"]} />}
      <div className="couple">
        <Poke name="cat" sound="meow" />
        <b className="hy">{pick === 2 ? "💞" : "❓"}</b>
        <Poke name="goat" sound="baa" />
      </div>
      <p>Mèo Minh muốn làm quen Dê Hồng. Bạn khuyên Mèo mang gì đi?</p>
      <div className="row">
        {OFFERS.map(([label], i) => (
          <button key={label} className={`btn ghost ${pick === i ? "picked" : ""}`} onClick={(e) => {
            setPick(i);
            fx(OFFERS[i][3], OFFERS[i][4]);
            if (!OFFERS[i][2]) shake(e.currentTarget.parentElement);
          }}>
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
      {done.length === CHECKS.length && <Burst icons={["🎉", "🌿", "✨", "🎊"]} />}
      <div className="couple">
        <Poke name="cat" sound="meow" className="shiver" />
        <b className="hy">🌿</b>
        <Poke name="goat" sound="baa" />
      </div>
      <p>Mèo run rẩy bưng trầu cau sang nhà Dê. Giúp họ nhà gái soi chàng rể:</p>
      <div className="row">
        {CHECKS.map(([label], i) => (
          <button
            key={label}
            className={`btn ghost ${done.includes(i) ? "picked" : ""}`}
            onClick={() => {
              const next = [...done.filter((x) => x !== i), i];
              setDone(next);
              const justPassed = next.length === CHECKS.length && done.length < CHECKS.length;
              if (justPassed) fx("fanfare", [80, 60, 80, 60, 250]);
              else fx("ting", 35);
            }}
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
  const started = useRef(false);

  useEffect(() => {
    if (time <= 0) return;
    const t = setTimeout(() => setTime(time - 1), 1000);
    return () => clearTimeout(t);
  }, [time]);

  const playing = time > 0;

  useEffect(() => {
    if (hole >= 0) fx("squeak");
  }, [hole]);

  // Hết giờ thì báo kết quả bằng tiếng.
  useEffect(() => {
    if (playing || !started.current) return;
    started.current = false;
    fx(score >= 10 ? "fanfare" : "sad", [200, 80, 200]);
  }, [playing]);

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
              if (hole !== i) {
                if (playing) fx("thud", 15);
                return;
              }
              fx("pop", 60);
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
            started.current = true;
            fx("whistle", 80);
          }}
        >
          🐭 Bắt đầu (20 giây)
        </button>
      )}
    </>
  );
}

const WALKERS = [
  ["🚩", "rat", "squeak"],
  ["🎺", "rat", "horn"],
  ["🥁", "pig", "drum"],
  ["🐎", "cat", "meow"],
  ["👰", "goat", "baa"],
  ["🎁", "rat", "squeak"],
  ["🧧", "rat", "chime"],
];

export function Procession() {
  const ref = useRef(null);
  const [bang, setBang] = useState(0);
  const step = useRef(null);

  // Đoàn rước tiến theo tay cuộn.
  useEffect(() => {
    const move = () => {
      const el = ref.current;
      const box = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
      // Kéo đoàn rước đi tới đâu, trống đánh tới đó.
      const now = Math.floor(progress * 12);
      if (step.current !== null && now !== step.current && progress > 0.15 && progress < 0.85) fx("drum", 25);
      step.current = now;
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
          {WALKERS.map(([icon, name, sound]) => (
            <button type="button" key={icon} className={`walker ${name === "goat" ? "palanquin" : ""}`} onClick={() => fx(sound, 40)}>
              {icon}
              <Art name={name} />
            </button>
          ))}
        </div>
        {bang > 0 && <Burst key={bang} icons={["🧨", "🌸", "✨", "🎊"]} />}
      </div>
      <p>Cuộn lên xuống để đoàn rước đi, chạm vào từng người để nghe.</p>
      <div className="row">
        <button className="btn" onClick={() => fx("horn", [200, 60, 200, 60, 400])}>🎺 Thổi kèn</button>
        <button className="btn" onClick={() => fx("drum", 120)}>🥁 Đánh trống</button>
        <button
          className="btn"
          onClick={(e) => {
            fx("crackers", [80, 40, 120, 40, 80, 40, 160, 40, 200, 40, 300]);
            shake(e.currentTarget.closest(".chapter"));
            setBang(bang + 1);
          }}
        >
          🧨 Đốt pháo
        </button>
      </div>
    </>
  );
}
