// Vẽ 4 khung ảnh của photobooth lên canvas.
const INK = "#2b1a12", RED = "#b8322a", GOLD = "#f2b632", PAPER = "#fbead0";

export const FRAMES = {
  "ruoc-dau": { label: "Rước dâu", w: 1080, h: 1350, slots: [[60, 190, 960, 920]] },
  "song-hy": { label: "Song Hỷ", w: 1080, h: 1350, slots: [[90, 90, 900, 1020]] },
  "bao-lang": { label: "Báo làng", w: 1080, h: 1350, slots: [[70, 400, 940, 720]] },
  "dai-4": {
    label: "Dải 4 ảnh",
    w: 720,
    h: 2160,
    slots: [0, 1, 2, 3].map((i) => [40, 40 + i * 470, 640, 450]),
  },
};

// Cắt ảnh cho vừa khít ô (giống object-fit: cover).
export function drawCover(ctx, img, x, y, w, h) {
  const iw = img.videoWidth || img.naturalWidth || img.width;
  const ih = img.videoHeight || img.naturalHeight || img.height;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

function text(ctx, value, x, y, size, color, font, weight = 800, maxWidth) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y, maxWidth);
}

function border(ctx, x, y, w, h, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.strokeRect(x, y, w, h);
}

// shots: ảnh đã chụp; art: {cat, goat, rat, pig}
export function drawFrame(ctx, id, shots, art, font) {
  const { w, h, slots } = FRAMES[id];
  ctx.fillStyle = id === "ruoc-dau" || id === "dai-4" ? RED : PAPER;
  ctx.fillRect(0, 0, w, h);

  slots.forEach(([x, y, sw, sh], i) => {
    ctx.fillStyle = "#e8d3ae";
    ctx.fillRect(x, y, sw, sh);
    if (shots[i]) drawCover(ctx, shots[i], x, y, sw, sh);
    else text(ctx, "📷", x + sw / 2, y + sh / 2, 90, INK, font);
    border(ctx, x, y, sw, sh, INK, 8);
  });

  const put = (name, x, y, width) => ctx.drawImage(art[name], x, y, width, width * 1.22);

  if (id === "ruoc-dau") {
    text(ctx, "MÈO RƯỚC DÊ", w / 2, 100, 100, "#ffe9a8", font);
    put("cat", 5, 930, 290);
    put("goat", 785, 930, 290);
    text(ctx, "Minh 💞 Hồng", w / 2, 1190, 72, "#fff", font);
    text(ctx, "Đám cưới vui nhất làng", w / 2, 1275, 40, "#ffe9a8", font, 600);
  } else if (id === "song-hy") {
    border(ctx, 30, 30, w - 60, h - 60, RED, 14);
    border(ctx, 56, 56, w - 112, h - 112, GOLD, 8);
    text(ctx, "囍", w / 2, 1180, 110, RED, "serif");
    text(ctx, "Minh & Hồng", w / 2, 1268, 56, INK, font);
    text(ctx, "Trăm năm", 210, 1200, 46, RED, font);
    text(ctx, "Hạnh phúc", w - 210, 1200, 46, RED, font);
  } else if (id === "bao-lang") {
    text(ctx, "BÁO LÀNG", w / 2, 95, 130, INK, font);
    ctx.fillStyle = INK;
    ctx.fillRect(50, 168, w - 100, 8);
    text(ctx, "Số đặc biệt Xuân Đinh Mùi · Giá: một phong bao", w / 2, 205, 34, INK, font, 600);
    ctx.fillRect(50, 236, w - 100, 4);
    text(ctx, "TIN NÓNG: MÈO ĐÃ RƯỚC ĐƯỢC DÊ!", w / 2, 300, 62, RED, font, 800, w - 90);
    text(ctx, "Nhân chứng tại hiện trường (ảnh dưới) xác nhận đã ăn no", w / 2, 362, 34, INK, font, 600, w - 90);
    text(ctx, "Chú rể Minh: “Tôi tự nguyện ăn rau.”", w / 2 - 90, 1190, 40, INK, font, 800, 700);
    text(ctx, "Cô dâu Hồng: “Ghi âm rồi nhé.”", w / 2 - 90, 1260, 40, INK, font, 800, 700);
    put("pig", 850, 1105, 190);
  } else {
    text(ctx, "Mèo rước Dê", w / 2, 1975, 70, "#ffe9a8", font);
    text(ctx, "Minh 💞 Hồng", w / 2, 2055, 46, "#fff", font, 600);
    put("cat", 8, 1975, 120);
    put("goat", w - 128, 1975, 120);
  }
}
