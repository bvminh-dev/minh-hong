"use client";
import { useEffect, useRef, useState } from "react";
import { api, useEntries } from "@/lib/client";
import { fx } from "@/lib/sound";
import { QUE } from "@/lib/que";

export function Fortune() {
  const [shaking, setShaking] = useState(false);
  const [que, setQue] = useState(null);
  const [canAsk, setCanAsk] = useState(false);
  const [listening, setListening] = useState(false);
  const busy = useRef(false);

  function draw() {
    if (busy.current) return;
    busy.current = true;
    setQue(null);
    setShaking(true);
    fx("rattle", [40, 60, 40, 60, 40, 60, 40, 60, 40]);
    setTimeout(() => {
      setQue(QUE[Math.floor(Math.random() * QUE.length)]);
      setShaking(false);
      busy.current = false;
      fx("chime", 250);
    }, 1400);
  }

  // iPhone bắt xin phép cảm biến bằng một cú chạm.
  useEffect(() => {
    if (typeof DeviceMotionEvent === "undefined" || !matchMedia("(pointer: coarse)").matches) return;
    if (typeof DeviceMotionEvent.requestPermission === "function") setCanAsk(true);
    else setListening(true);
  }, []);

  useEffect(() => {
    if (!listening) return;
    const onMotion = (e) => {
      const a = e.acceleration;
      if (a && Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 18) draw();
    };
    addEventListener("devicemotion", onMotion);
    return () => removeEventListener("devicemotion", onMotion);
  }, [listening]);

  return (
    <div className="panel">
      <h3>🎋 Gieo quẻ đầu năm</h3>
      <button className={`tube ${shaking ? "shake" : ""}`} onClick={draw} aria-label="Lắc ống xăm">
        <span>||||||</span>
        <b>xin quẻ</b>
      </button>
      <p>Chạm vào ống{listening ? " hoặc lắc điện thoại" : ""} để rút quẻ.</p>
      {canAsk && !listening && (
        <button
          className="btn ghost"
          onClick={async () => setListening((await DeviceMotionEvent.requestPermission()) === "granted")}
        >
          📱 Cho phép lắc điện thoại
        </button>
      )}
      {que && (
        <div className="que">
          <h4>Quẻ {que[0]}</h4>
          <p className="poem">{que[1]}</p>
          <p>{que[2]}</p>
        </div>
      )}
    </div>
  );
}

export function WishTree() {
  const { list, error, reload } = useEntries("type=dream");
  const [form, setForm] = useState({ name: "", message: "", private: false });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "dream", ...form }),
      });
      fx("chime", [60, 50, 150]);
      setStatus(form.private ? "Đã cất kín điều ước của bạn 🤫" : "Đã treo lên cây nêu 🏮");
      setForm({ ...form, message: "" });
      reload();
    } catch (err) {
      setStatus(err.message);
    }
    setBusy(false);
  }

  return (
    <div className="panel">
      <h3>🏮 Cây nêu điều ước</h3>
      <div className="tree">
        {list?.map((d, i) => (
          <details key={d.id} className="lantern" style={{ animationDelay: `${(i % 7) * -0.4}s` }}>
            <summary onClick={() => fx("ting", 30)}>🏮 {d.name}</summary>
            <p>{d.message}</p>
          </details>
        ))}
        {list?.length === 0 && <p>Cây còn trống, treo điều ước đầu tiên nhé!</p>}
      </div>
      {error && <p className="error">{error}</p>}
      <form onSubmit={send}>
        <input placeholder="Tên của bạn" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={40} required />
        <textarea placeholder="Năm Đinh Mùi này bạn ước gì?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} maxLength={300} rows={2} required />
        <label className="check">
          <input type="checkbox" checked={form.private} onChange={(e) => setForm({ ...form, private: e.target.checked })} />
          Giữ kín (không hiện trên cây)
        </label>
        <button className="btn" disabled={busy}>{busy ? "Đang treo…" : "Treo điều ước"}</button>
      </form>
      <p role="status">{status}</p>
    </div>
  );
}
