"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import { CHAPTERS, GIFTS } from "@/lib/config";

// Thu nhỏ ảnh trên máy trước khi gửi lên.
async function shrink(file) {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
}

export default function Admin() {
  const [key, setKey] = useState("");
  const [items, setItems] = useState(null);
  const [chapter, setChapter] = useState("dam-ngo");
  const [status, setStatus] = useState("");
  const auth = { headers: { "x-admin-key": key } };

  async function load() {
    const lists = await Promise.all(["photo", "wish", "dream"].map((t) => api(`/api/entries?type=${t}`, auth)));
    setItems(lists.flat());
  }

  async function login(e) {
    e.preventDefault();
    try {
      await api("/api/entries/000000000000000000000000", { method: "DELETE", ...auth });
    } catch (err) {
      // "Không tìm thấy" nghĩa là mã đúng.
      if (err.message !== "Không tìm thấy") return setStatus(err.message);
    }
    setStatus("");
    load().catch((err) => setStatus(err.message));
  }

  async function upload(e) {
    const files = [...e.target.files];
    e.target.value = "";
    try {
      for (const [i, file] of files.entries()) {
        setStatus(`Đang tải ${i + 1}/${files.length}…`);
        const form = new FormData();
        form.append("file", await shrink(file), "anh.jpg");
        form.append("name", "Minh & Hồng");
        form.append("chapter", chapter);
        await api("/api/photos", { method: "POST", body: form, ...auth });
      }
      setStatus("Đã thêm ảnh vào cuộn tranh.");
      await load();
    } catch (err) {
      setStatus(err.message);
    }
  }

  async function remove(item) {
    if (!confirm("Xóa hẳn mục này? Không khôi phục được.")) return;
    try {
      await api(`/api/entries/${item.id}`, { method: "DELETE", ...auth });
      setItems((list) => list.filter((x) => x.id !== item.id));
    } catch (err) {
      setStatus(err.message);
    }
  }

  if (!items)
    return (
      <main className="admin">
        <h1>🔑 Quản lý</h1>
        <form className="panel" onSubmit={login}>
          <input type="password" placeholder="Mã quản lý (ADMIN_KEY)" value={key} onChange={(e) => setKey(e.target.value)} required />
          <button className="btn">Vào</button>
          <p role="status">{status}</p>
        </form>
      </main>
    );

  return (
    <main className="admin">
      <h1>🔑 Quản lý</h1>
      <div className="panel">
        <h3>Thêm ảnh thật vào một chương</h3>
        <select value={chapter} onChange={(e) => setChapter(e.target.value)} aria-label="Chương">
          {Object.entries(CHAPTERS).map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
        <label className="btn">
          Chọn ảnh
          <input type="file" accept="image/*" multiple hidden onChange={upload} />
        </label>
        <p role="status">{status}</p>
      </div>
      <ul className="cards">
        {items.map((x) => (
          <li key={x.id}>
            {x.url && <img src={x.url} alt="" loading="lazy" />}
            {x.message && <p>{x.message}</p>}
            <small>
              {x.type === "photo" ? "Ảnh" : x.type === "wish" ? GIFTS[x.gift] : x.private ? "Điều ước kín" : "Điều ước"} · {x.name}
              {x.chapter && ` · ${CHAPTERS[x.chapter]}`}
            </small>
            <button className="btn ghost small" onClick={() => remove(x)}>Xóa</button>
          </li>
        ))}
      </ul>
      {!items.length && <p>Chưa có gì.</p>}
    </main>
  );
}
