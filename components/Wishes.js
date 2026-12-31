"use client";
import { useState } from "react";
import Art from "./Art";
import { api, useEntries } from "@/lib/client";
import { GIFTS } from "@/lib/config";
import { fx } from "@/lib/sound";

export default function Wishes() {
  const { list, error, reload } = useEntries("type=wish");
  const [form, setForm] = useState({ name: "", message: "", gift: "phongbao" });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [runner, setRunner] = useState(null);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      await api("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "wish", ...form }),
      });
      fx("happy", [60, 50, 150]);
      [700, 1300, 1900].forEach((ms) => setTimeout(() => fx("squeak"), ms)); // chuột chạy qua
      setRunner({ id: Date.now(), icon: GIFTS[form.gift].split(" ")[0] });
      setForm({ ...form, message: "" });
      setStatus("Chuột đã đội lễ đi rồi. Cảm ơn bạn!");
      reload();
    } catch (err) {
      setStatus(err.message);
    }
    setBusy(false);
  }

  return (
    <div className="panel">
      <h3>💌 Gửi lời chúc kèm lễ vật</h3>
      <form onSubmit={send}>
        <input placeholder="Tên của bạn" value={form.name} onChange={set("name")} maxLength={40} required />
        <textarea placeholder="Lời chúc" value={form.message} onChange={set("message")} maxLength={300} rows={3} required />
        <select value={form.gift} onChange={(e) => {
          set("gift")(e);
          fx("ting", 25);
        }} aria-label="Lễ vật">
          {Object.entries(GIFTS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button className="btn" disabled={busy}>{busy ? "Đang gửi…" : "Cống lễ"}</button>
      </form>
      <p role="status">{status}</p>
      {runner && (
        <div className="runway" key={runner.id} aria-hidden="true">
          <span className="runner">
            <b>{runner.icon}</b>
            <Art name="rat" />
          </span>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      <ul className="cards">
        {list?.map((w) => (
          <li key={w.id}>
            <p>{w.message}</p>
            <small>{GIFTS[w.gift]} · {w.name}</small>
          </li>
        ))}
      </ul>
      {list?.length === 0 && <p>Chưa có lời chúc nào. Mở hàng đi bạn ơi!</p>}
    </div>
  );
}
