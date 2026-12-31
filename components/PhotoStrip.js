"use client";
import Link from "next/link";
import { useEntries } from "@/lib/client";

export default function PhotoStrip() {
  const { list } = useEntries("type=photo");
  return (
    <div className="panel">
      <h3>📸 Ảnh từ khách mời</h3>
      {list?.length ? (
        <div className="diary">
          {list.slice(0, 6).map((p) => (
            <a key={p.id} href={p.url} target="_blank" rel="noreferrer">
              <img src={p.url} alt={`Ảnh của ${p.name}`} loading="lazy" />
            </a>
          ))}
        </div>
      ) : (
        <p>Chưa có ảnh nào. Bạn làm người đầu tiên nhé!</p>
      )}
      <div className="row">
        <Link className="btn" href="/photobooth">📷 Vào photobooth</Link>
        <Link className="btn ghost" href="/album">🖼️ Xem cả album</Link>
      </div>
    </div>
  );
}
