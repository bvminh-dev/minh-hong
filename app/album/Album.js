"use client";
import Link from "next/link";
import { useState } from "react";
import { useEntries } from "@/lib/client";

export default function Album() {
  const { list, error } = useEntries("type=photo");
  const [open, setOpen] = useState(null);
  return (
    <main className="album">
      <h1>🖼️ Album cả làng</h1>
      <Link className="btn" href="/photobooth">📷 Thêm ảnh của bạn</Link>
      {error && <p className="error">{error}</p>}
      {!list && !error && <p>Đang mở album…</p>}
      {list?.length === 0 && <p>Chưa có ảnh nào.</p>}
      <div className="grid">
        {list?.map((p) => (
          <button key={p.id} onClick={() => setOpen(p)}>
            <img src={p.url} alt={`Ảnh của ${p.name}`} loading="lazy" />
            <small>{p.name}</small>
          </button>
        ))}
      </div>
      {open && (
        <div className="lightbox" onClick={() => setOpen(null)}>
          <img src={open.url} alt={`Ảnh của ${open.name}`} />
          <div className="row">
            <a className="btn" href={open.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
              Mở ảnh gốc
            </a>
            <button className="btn ghost">Đóng</button>
          </div>
        </div>
      )}
    </main>
  );
}
