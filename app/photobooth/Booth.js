"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { characterSvg, stickerSvg, STICKERS } from "@/lib/art";
import { FRAMES, drawFrame } from "@/lib/frames";
import { api, loadImage, svgImage } from "@/lib/client";
import { fx } from "@/lib/sound";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const OUTSIDE = "Nếu đang xem trong Zalo, Facebook hoặc trình duyệt bên trong VS Code, hãy mở bằng Chrome, Edge hay Safari.";

const ASK =
  "Trình duyệt chưa được phép dùng camera. Bấm biểu tượng bên trái địa chỉ web (hoặc hình camera bên phải), chọn “Cho phép”, rồi tải lại trang.";

const WAITING = "Trình duyệt đang chờ bạn cho phép camera. Hãy bấm “Cho phép” ở hộp hỏi hoặc ở biểu tượng cạnh địa chỉ web.";

function cameraProblem(err) {
  if (err.name === "NotAllowedError")
    return `${ASK} ${OUTSIDE}`;
  if (err.name === "NotFoundError") return "Không tìm thấy camera trên máy này. Bạn bấm “Chọn ảnh” nhé.";
  if (err.name === "NotReadableError")
    return "Camera đang bị ứng dụng khác dùng (Zalo, Zoom, Teams…). Tắt ứng dụng đó rồi thử lại.";
  return `Không mở được camera (${err.name}). ${OUTSIDE}`;
}

// Ảnh thu nhỏ của từng khung để khách chọn.
function Thumb({ id, art }) {
  const ref = useRef(null);
  const { w, h } = FRAMES[id];
  const height = 110;
  useEffect(() => {
    if (!art) return;
    const ctx = ref.current.getContext("2d");
    ctx.setTransform(ref.current.height / h, 0, 0, ref.current.height / h, 0, 0);
    drawFrame(ctx, id, [], art, getComputedStyle(document.body).fontFamily);
  }, [id, art, h]);
  return <canvas ref={ref} width={(height * 2 * w) / h} height={height * 2} style={{ height }} />;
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
  const liveSlot = useRef(null);
  const liveFrame = useRef(null);
  const request = useRef(0); // đánh số lượt mở camera, lượt cũ về muộn thì bỏ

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
    (highlight, live) => {
      if (!art || !canvas.current) return;
      const ctx = canvas.current.getContext("2d");
      drawFrame(ctx, frame, live ? [...shots, live] : shots, art, getComputedStyle(document.body).fontFamily);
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
    request.current++;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCamera(false);
    setOpening(false);
  }

  async function openCamera(mode = facing) {
    setCameraError("");
    stopCamera();
    const id = request.current;
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        window.isSecureContext
          ? `Trình duyệt này không mở được camera. ${OUTSIDE}`
          : "Camera chỉ chạy trên địa chỉ https (hoặc localhost trên máy tính). Bạn bấm “Chọn ảnh” nhé."
      );
      return;
    }
    setOpening(true);
    // Có khi trình duyệt chỉ hiện biểu tượng nhỏ xin quyền rồi đứng chờ.
    const slow = setTimeout(() => id === request.current && setCameraError(WAITING), 4000);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1920 }, height: { ideal: 1440 } },
        audio: false,
      });
      if (id !== request.current) {
        // Khách đã rời trang hoặc chọn ảnh khác trong lúc chờ: tắt ngay, không để camera bật ngầm.
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      setCameraError("");
      setFacing(mode);
      setCamera(true);
    } catch (err) {
      if (id === request.current) setCameraError(`${cameraProblem(err)} (mã lỗi: ${err.name})`);
    } finally {
      clearTimeout(slow);
      if (id === request.current) setOpening(false);
    }
  }

  // Vào trang là mở camera luôn. Trình duyệt tự hỏi quyền nếu chưa được cấp.
  useEffect(() => {
    openCamera("user");
    return () => stopCamera();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!camera || !v) return;
    v.srcObject = stream.current;
    v.play().catch(() => {});
  }, [camera]);

  // Đưa khung hình camera vào canvas, lật gương nếu là camera trước.
  const grabFrame = useCallback(
    (target) => {
      const v = video.current;
      if (!v?.videoWidth) return null;
      const scale = Math.min(1, 1600 / v.videoWidth);
      const width = Math.round(v.videoWidth * scale);
      const height = Math.round(v.videoHeight * scale);
      if (target.width !== width || target.height !== height) {
        target.width = width;
        target.height = height;
      }
      const ctx = target.getContext("2d");
      const mirror = facing === "user";
      ctx.setTransform(mirror ? -1 : 1, 0, 0, 1, mirror ? width : 0, 0);
      ctx.drawImage(v, 0, 0, width, height);
      return target;
    },
    [facing]
  );

  // Camera đang mở thì vẽ lại liên tục để khách thấy mình ngay trong khung.
  useEffect(() => {
    if (!camera || !art) return;
    liveFrame.current ||= document.createElement("canvas");
    let id;
    const loop = () => {
      paint(selected, grabFrame(liveFrame.current));
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(id);
  }, [camera, art, paint, selected, grabFrame]);

  // Cuộn tới ô đang chụp.
  useEffect(() => {
    // Khung 1 ảnh chỉ cuộn vừa đủ thấy, để không che mất dãy chọn khung.
    if (camera) liveSlot.current?.scrollIntoView({ block: need > 1 ? "center" : "nearest", behavior: "smooth" });
  }, [camera, frame, shots.length]);

  async function shoot() {
    setShooting(true);
    let taken = ready ? [] : shots;
    while (taken.length < need && stream.current) {
      for (let i = 3; i > 0; i--) {
        setCount(i);
        fx("beep", 30);
        await wait(1000);
      }
      setCount(0);
      if (!stream.current || !video.current?.videoWidth) break;
      fx("shutter", 100);
      taken = [...taken, grabFrame(document.createElement("canvas"))];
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
      setCameraError("");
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
    fx("pop", 30);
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
  const [sx, sy, sw, sh] = slots[Math.min(shots.length, need - 1)];
  const percent = (value, total) => `${(value / total) * 100}%`;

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

      <div className="frames">
        {Object.entries(FRAMES).map(([id, f]) => (
          <button key={id} className={frame === id ? "picked" : ""} onClick={() => setFrame(id)} disabled={shooting}>
            <Thumb id={id} art={art} />
            <small>{f.label}</small>
          </button>
        ))}
      </div>

      {/* Video chỉ làm nguồn hình, khách nhìn thấy nó bên trong khung. */}
      <video ref={video} autoPlay playsInline muted className="source" />

      <div className="stage" style={{ width: `min(100%, 460px, calc(${frame === "dai-4" ? 130 : 72}vh * ${w / h}))` }}>
        <canvas
          ref={canvas}
          width={w}
          height={h}
          style={{ touchAction: stickers.length ? "none" : "auto" }}
          onPointerDown={grab}
          onPointerMove={move}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        />
        {camera && (
          <div ref={liveSlot} className="live" style={{ left: percent(sx, w), top: percent(sy, h), width: percent(sw, w), height: percent(sh, h) }}>
            {count > 0 && <b className="count">{count}</b>}
          </div>
        )}
      </div>

      <div className="controls">
        {camera ? (
          <>
            <button className="btn" onClick={shoot} disabled={shooting}>
              {shooting ? `Đang chụp ${Math.min(shots.length + 1, need)}/${need}` : need > 1 ? `📸 Chụp ${need - shots.length} tấm` : "📸 Chụp (3 giây)"}
            </button>
            <button className="btn ghost" onClick={() => openCamera(facing === "user" ? "environment" : "user")} disabled={shooting}>
              🔄 Đổi camera
            </button>
          </>
        ) : (
          <button
            className="btn"
            disabled={opening}
            onClick={() => {
              if (ready) setShots([]);
              openCamera();
            }}
          >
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
      {cameraError && (
        <>
          <p className="error" role="alert">{cameraError}</p>
          {/* Trên điện thoại, ô này mở thẳng app camera, không cần quyền của trang web. */}
          <label className="btn">
            📱 Chụp bằng camera của máy
            <input type="file" accept="image/*" capture="user" onChange={pick} hidden />
          </label>
        </>
      )}
      {need > 1 && shots.length > 0 && !ready && <p>Đã có {shots.length}/{need} tấm, thêm nữa nhé.</p>}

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
