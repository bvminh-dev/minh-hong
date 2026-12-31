"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { characterSvg, stickerSvg, STICKERS } from "@/lib/art";
import { FRAMES, drawFrame } from "@/lib/frames";
import { api, loadImage, svgImage } from "@/lib/client";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const OUTSIDE = "Nếu đang xem trong Zalo, Facebook hoặc trình duyệt bên trong VS Code, hãy mở bằng Chrome, Edge hay Safari.";

function cameraProblem(err) {
  if (err.name === "NotAllowedError")
    return `Camera đang bị chặn. Bấm biểu tượng cạnh địa chỉ web, cho phép Camera rồi tải lại trang. ${OUTSIDE}`;
  if (err.name === "NotFoundError") return "Không tìm thấy camera trên máy này. Bạn bấm “Chọn ảnh” nhé.";
  if (err.name === "NotReadableError")
    return "Camera đang bị ứng dụng khác dùng (Zalo, Zoom, Teams…). Tắt ứng dụng đó rồi thử lại.";
  return `Không mở được camera (${err.name}). ${OUTSIDE}`;
}

export default function Booth() {
  const [frame, setFrame] = useState("ruoc-dau");
  const [shots, setShots] = useState([]);
  const [stickers, setStickers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [art, setArt] = useState(null);
  const [camera, setCamera] = useState(false);
  const [facing, setFacing] = useState("user");
  const [count, setCount] = useState(0);
  const [shooting, setShooting] = useState(false);
  const [file, setFile] = useState(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [posted, setPosted] = useState(false);
  const [opening, setOpening] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const canvas = useRef(null);
  const video = useRef(null);
  const stream = useRef(null);
  const drag = useRef(null);

  const { w, h, slots } = FRAMES[frame];
  const need = slots.length;
  const ready = shots.length >= need;

  // Nạp nhân vật, sticker và phông chữ một lần.
  useEffect(() => {
    const names = ["cat", "goat", "pig", "rat"];
    Promise.all([
      ...names.map((n) => svgImage(characterSvg(n))),
      ...Object.keys(STICKERS).map((n) => svgImage(stickerSvg(n))),
      document.fonts.load(`800 40px ${getComputedStyle(document.body).fontFamily}`, "Mèo rước Dê"),
    ]).then((loaded) => {
      const keys = [...names, ...Object.keys(STICKERS)];
      setArt(Object.fromEntries(keys.map((k, i) => [k, loaded[i]])));
    });
  }, []);

  const paint = useCallback(
    (highlight) => {
      if (!art || !canvas.current) return;
      const ctx = canvas.current.getContext("2d");
      drawFrame(ctx, frame, shots, art, getComputedStyle(document.body).fontFamily);
      for (const s of stickers) {
        const img = art[s.kind];
        const height = (s.size * img.height) / img.width;
        ctx.drawImage(img, s.x - s.size / 2, s.y - height / 2, s.size, height);
        if (highlight === s.id) {
          ctx.setLineDash([14, 10]);
          ctx.strokeStyle = "#1565c0";
          ctx.lineWidth = 5;
          ctx.strokeRect(s.x - s.size / 2, s.y - height / 2, s.size, height);
          ctx.setLineDash([]);
        }
      }
    },
    [art, frame, shots, stickers]
  );

  // Vẽ lại, và chuẩn bị sẵn file để nút chia sẻ phản hồi ngay (iPhone yêu cầu vậy).
  useEffect(() => {
    paint(selected);
    setFile(null);
    setPosted(false);
    if (!art || !ready) return;
    const timer = setTimeout(() => {
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      paint(null);
      out.getContext("2d").drawImage(canvas.current, 0, 0);
      paint(selected);
      out.toBlob((blob) => blob && setFile(new File([blob], "meo-ruoc-de.jpg", { type: "image/jpeg" })), "image/jpeg", 0.88);
    }, 250);
    return () => clearTimeout(timer);
    // selected chỉ đổi khung chọn, không đổi ảnh xuất ra.
  }, [paint, art, ready, w, h]);

  useEffect(() => paint(selected), [selected, paint]);

  function stopCamera() {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCamera(false);
  }
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);

  async function openCamera(mode = facing) {
    setCameraError("");
    stopCamera();
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        window.isSecureContext
          ? `Trình duyệt này không mở được camera. ${OUTSIDE}`
          : "Camera chỉ chạy trên địa chỉ https (hoặc localhost trên máy tính). Bạn bấm “Chọn ảnh” nhé."
      );
      return;
    }
    setOpening(true);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1920 }, height: { ideal: 1440 } },
        audio: false,
      });
      setFacing(mode);
      setCamera(true);
    } catch (err) {
      setCameraError(cameraProblem(err));
    }
    setOpening(false);
  }

  useEffect(() => {
    const v = video.current;
    if (!camera || !v) return;
    v.srcObject = stream.current;
    v.play().catch(() => {});
    v.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [camera]);

  function snap() {
    const v = video.current;
    const shot = document.createElement("canvas");
    shot.width = v.videoWidth;
    shot.height = v.videoHeight;
    const ctx = shot.getContext("2d");
    if (facing === "user") {
      ctx.translate(shot.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0);
    return shot;
  }

  async function shoot() {
    setShooting(true);
    let taken = ready ? [] : shots;
    while (taken.length < need && stream.current) {
      for (let i = 3; i > 0; i--) {
        setCount(i);
        await wait(1000);
      }
      setCount(0);
      if (!stream.current || !video.current?.videoWidth) break;
      taken = [...taken, snap()];
      setShots(taken);
      await wait(600);
    }
    setShooting(false);
    if (taken.length >= need) stopCamera();
  }

  async function pick(e) {
    const files = [...e.target.files].slice(0, need);
    e.target.value = "";
    if (!files.length) return;
    try {
      const images = await Promise.all(files.map((f) => loadImage(URL.createObjectURL(f))));
      setShots((old) => [...(old.length >= need ? [] : old), ...images].slice(0, need));
      stopCamera();
      setStatus("");
    } catch {
      setStatus("Ảnh này không đọc được, thử ảnh khác nhé.");
    }
  }

  function addSticker(kind) {
    const id = Date.now();
    const size = kind === "chu-hy" ? w * 0.18 : w * 0.34;
    setStickers([...stickers, { id, kind, x: w / 2, y: h * (0.22 + (stickers.length % 5) * 0.13), size }]);
    setSelected(id);
  }

  function point(e) {
    const box = canvas.current.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * w, y: ((e.clientY - box.top) / box.height) * h };
  }

  function grab(e) {
    const p = point(e);
    const hit = [...stickers].reverse().find((s) => Math.abs(p.x - s.x) < s.size / 2 && Math.abs(p.y - s.y) < s.size / 2);
    setSelected(hit?.id ?? null);
    if (!hit) return;
    drag.current = { id: hit.id, dx: p.x - hit.x, dy: p.y - hit.y };
    canvas.current.setPointerCapture(e.pointerId);
  }

  function move(e) {
    const d = drag.current;
    if (!d) return;
    const p = point(e);
    setStickers((list) => list.map((s) => (s.id === d.id ? { ...s, x: p.x - d.dx, y: p.y - d.dy } : s)));
  }

  const current = stickers.find((s) => s.id === selected);

  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = `meo-ruoc-de-${Date.now()}.jpg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  async function share() {
    if (!navigator.canShare?.({ files: [file] })) {
      download();
      setStatus("Máy này không chia sẻ trực tiếp được. Ảnh đã tải về, bạn đăng lên Zalo/Facebook nhé.");
      return;
    }
    try {
      await navigator.share({ files: [file], title: "Mèo rước Dê", text: "Đám cưới Minh 💞 Hồng" });
    } catch (err) {
      if (err.name !== "AbortError") setStatus("Chưa chia sẻ được, bạn bấm “Tải về” rồi đăng nhé.");
    }
  }

  async function post() {
    setBusy(true);
    setStatus("Đang đăng…");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("name", name);
      await api("/api/photos", { method: "POST", body: form });
      setPosted(true);
      setStatus("Đã đăng vào album 🎉");
    } catch (err) {
      setStatus(err.message);
    }
    setBusy(false);
  }

  return (
    <main className="booth">
      <h1>📷 Photobooth</h1>

      <div className="row">
        {Object.entries(FRAMES).map(([id, f]) => (
          <button key={id} className={`btn ghost ${frame === id ? "picked" : ""}`} onClick={() => setFrame(id)} disabled={shooting}>
            {f.label}
          </button>
        ))}
      </div>

      {camera && (
        <div className="viewfinder" style={{ aspectRatio: `${slots[0][2]} / ${slots[0][3]}` }}>
          <video ref={video} autoPlay playsInline muted className={facing === "user" ? "mirror" : ""} />
          {count > 0 && <b className="count">{count}</b>}
        </div>
      )}

      <div className="row">
        {camera ? (
          <>
            <button className="btn" onClick={shoot} disabled={shooting}>
              {shooting ? `Đang chụp ${Math.min(shots.length + 1, need)}/${need}` : need > 1 ? `📸 Chụp ${ready ? need : need - shots.length} tấm` : "📸 Chụp (3 giây)"}
            </button>
            <button className="btn ghost" onClick={() => openCamera(facing === "user" ? "environment" : "user")} disabled={shooting}>
              🔄 Đổi camera
            </button>
          </>
        ) : (
          <button className="btn" onClick={() => openCamera()} disabled={opening}>
            🎥 {opening ? "Đang mở camera…" : ready ? "Chụp lại" : shots.length ? "Chụp tiếp" : "Mở camera"}
          </button>
        )}
        <label className="btn ghost">
          🖼️ Chọn ảnh
          <input type="file" accept="image/*" multiple={need > 1} onChange={pick} hidden />
        </label>
        {shots.length > 0 && !shooting && (
          <button className="btn ghost" onClick={() => setShots([])}>🗑️ Bỏ ảnh</button>
        )}
      </div>
      {cameraError && <p className="error" role="alert">{cameraError}</p>}
      {need > 1 && shots.length > 0 && !ready && <p>Đã có {shots.length}/{need} tấm, thêm nữa nhé.</p>}

      <canvas
        ref={canvas}
        width={w}
        height={h}
        className={frame === "dai-4" ? "strip" : ""}
        onPointerDown={grab}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      />

      <p>Chạm để thêm sticker, kéo trên ảnh để đặt chỗ:</p>
      <div className="row">
        {Object.entries(STICKERS).map(([kind, s]) => (
          <button key={kind} className="btn ghost small" onClick={() => addSticker(kind)}>{s.label}</button>
        ))}
      </div>
      {current && (
        <div className="row">
          <label className="check">
            Cỡ
            <input
              type="range"
              min={w * 0.08}
              max={w}
              value={current.size}
              onChange={(e) => setStickers(stickers.map((s) => (s.id === current.id ? { ...s, size: Number(e.target.value) } : s)))}
            />
          </label>
          <button
            className="btn ghost small"
            onClick={() => {
              setStickers(stickers.filter((s) => s.id !== current.id));
              setSelected(null);
            }}
          >
            ✖ Gỡ sticker
          </button>
        </div>
      )}

      <div className="panel">
        {!ready && <p>Chụp hoặc chọn ảnh xong là tải về, chia sẻ được ngay.</p>}
        <div className="row">
          <button className="btn" onClick={download} disabled={!file}>⬇️ Tải về</button>
          <button className="btn" onClick={share} disabled={!file}>📤 Chia sẻ Zalo / Facebook</button>
        </div>
        <input placeholder="Tên của bạn" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
        <button className="btn" onClick={post} disabled={!file || busy || posted}>💞 Đăng vào album chung</button>
        <p role="status">{status}</p>
        {posted && <Link href="/album">Xem album →</Link>}
      </div>
    </main>
  );
}
