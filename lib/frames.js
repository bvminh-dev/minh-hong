// Vẽ các khung ảnh của photobooth lên canvas. Thêm khung mới: thêm một mục vào FRAMES.
const INK = "#2b1a12", RED = "#b8322a", GOLD = "#f2b632", PAPER = "#fbead0", CREAM = "#ffe9a8";
const GREEN = "#3f8f5f", BLUE = "#4a78b8", PINK = "#ef7f9c";

// Cắt ảnh cho vừa khít ô (giống object-fit: cover).
export function drawCover(ctx, img, x, y, w, h) {
  const iw = img.videoWidth || img.naturalWidth || img.width;
  const ih = img.videoHeight || img.naturalHeight || img.height;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

// Bộ bút vẽ dùng chung cho các khung.
function tools(ctx, art, font, w, h) {
  const rect = (x, y, width, height, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  const border = (x, y, width, height, color, line) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.strokeRect(x, y, width, height);
  };
  const text = (value, x, y, size, color, { weight = 800, max, align = "center", family = font } = {}) => {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y, max);
  };
  const circle = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const flower = (x, y, r, color) => {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      circle(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, color);
    }
    circle(x, y, r * 0.55, GOLD);
  };
  const shape = (points, fill, line = 8) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = line;
    ctx.stroke();
  };
  const put = (name, x, y, width) => ctx.drawImage(art[name], x, y, width, width * 1.22);
  return { ctx, w, h, rect, border, text, circle, flower, shape, put };
}

const single = (x, y, w, h) => [[x, y, w, h]];
const portrait = { w: 1080, h: 1350 };

export const FRAMES = {
  "ruoc-dau": {
    label: "Rước dâu",
    ...portrait,
    bg: RED,
    slots: single(60, 190, 960, 920),
    top: ({ text, put }) => {
      text("MÈO RƯỚC DÊ", 540, 100, 100, CREAM);
      put("cat", 5, 930, 290);
      put("goat", 785, 930, 290);
      text("Minh 💞 Hồng", 540, 1190, 72, "#fff");
      text("Đám cưới vui nhất làng", 540, 1275, 40, CREAM, { weight: 600 });
    },
  },

  "dam-ngo": {
    label: "Dạm ngõ",
    ...portrait,
    bg: GREEN,
    slots: single(60, 180, 960, 900),
    top: ({ text, put }) => {
      text("LỄ DẠM NGÕ", 540, 95, 96, CREAM);
      text("Minh 💞 Hồng", 540, 1170, 70, "#fff");
      text("Ngày 01 · 01 · 2027", 540, 1265, 48, CREAM);
      put("cat", 15, 1070, 220);
      put("goat", 845, 1070, 220);
    },
  },

  "song-hy": {
    label: "Song Hỷ",
    ...portrait,
    bg: PAPER,
    slots: single(90, 90, 900, 1020),
    top: ({ text, border }) => {
      border(30, 30, 1020, 1290, RED, 14);
      border(56, 56, 968, 1238, GOLD, 8);
      text("囍", 540, 1180, 110, RED, { family: "serif" });
      text("Minh & Hồng", 540, 1268, 56, INK);
      text("Trăm năm", 210, 1200, 46, RED);
      text("Hạnh phúc", 870, 1200, 46, RED);
    },
  },

  "bao-lang": {
    label: "Báo làng",
    ...portrait,
    bg: PAPER,
    slots: single(70, 400, 940, 720),
    top: ({ text, rect, put }) => {
      text("BÁO LÀNG", 540, 95, 130, INK);
      rect(50, 168, 980, 8, INK);
      text("Số đặc biệt Xuân Đinh Mùi · Giá: một phong bao", 540, 205, 34, INK, { weight: 600 });
      rect(50, 236, 980, 4, INK);
      text("TIN NÓNG: MÈO ĐÃ RƯỚC ĐƯỢC DÊ!", 540, 300, 62, RED, { max: 990 });
      text("Nhân chứng tại hiện trường (ảnh dưới) xác nhận đã ăn no", 540, 362, 34, INK, { weight: 600, max: 990 });
      text("Chú rể Minh: “Tôi tự nguyện ăn rau.”", 450, 1190, 40, INK, { max: 700 });
      text("Cô dâu Hồng: “Ghi âm rồi nhé.”", 450, 1260, 40, INK, { max: 700 });
      put("pig", 850, 1105, 190);
    },
  },

  "truy-na": {
    label: "Truy nã",
    ...portrait,
    bg: "#e9cf9a",
    slots: single(140, 330, 800, 750),
    top: ({ text, border, circle, put }) => {
      border(30, 30, 1020, 1290, INK, 10);
      [[75, 75], [1005, 75], [75, 1275], [1005, 1275]].forEach(([x, y]) => circle(x, y, 18, "#6b4a2b"));
      text("TRUY NÃ", 540, 145, 180, INK);
      text("KẺ ĂN CỖ KHỎE NHẤT LÀNG", 540, 270, 54, RED, { max: 940 });
      text("TIỀN THƯỞNG: MỘT ĐĨA BÁNH CỐM", 540, 1150, 52, INK, { max: 940 });
      text("Ai thấy xin báo chú Lợn MC", 450, 1240, 42, INK, { weight: 600 });
      put("pig", 870, 1182, 105);
    },
  },

  "co-lang": {
    label: "Ăn cỗ",
    ...portrait,
    bg: GOLD,
    slots: single(60, 210, 960, 870),
    top: ({ text, put }) => {
      text("TÔI ĐÃ ĂN CỖ!", 540, 85, 100, RED);
      text("🍗  🍚  🥮  🍲  🍤  🍉", 540, 170, 48, INK);
      text("No căng bụng", 540, 1170, 72, INK);
      text("Đám cưới Mèo rước Dê", 540, 1260, 42, RED);
      put("pig", 10, 1055, 230);
      put("rat", 840, 1055, 230);
    },
  },

  "ho-tong": {
    label: "Đội Chuột",
    ...portrait,
    bg: BLUE,
    slots: single(60, 220, 960, 860),
    top: ({ text, put }) => {
      text("ĐỘI HỘ TỐNG NHÀ CHUỘT", 540, 90, 70, CREAM, { max: 1000 });
      text("Rước Mèo & Dê, lương trả bằng bánh", 540, 168, 40, "#fff", { weight: 600 });
      [60, 320, 580, 840].forEach((x, i) => put("rat", x, i % 2 ? 1100 : 1070, 180));
    },
  },

  "len-kieu": {
    label: "Lên kiệu",
    ...portrait,
    bg: "#cfe8f5",
    slots: single(170, 370, 740, 700),
    top: ({ text, shape, circle, rect, put }) => {
      shape([[80, 370], [240, 200], [840, 200], [1000, 370]], RED);
      circle(540, 180, 42, GOLD);
      rect(80, 355, 920, 36, GOLD);
      shape([[120, 390], [190, 390], [160, 1070], [120, 1070]], RED);
      shape([[890, 390], [960, 390], [960, 1070], [920, 1070]], RED);
      rect(20, 1085, 1040, 30, "#8a5a2b");
      text("MỜI LÊN KIỆU", 540, 90, 96, RED);
      text("囍", 540, 285, 90, CREAM, { family: "serif" });
      put("rat", 30, 1100, 200);
      put("rat", 850, 1100, 200);
      text("Minh 💞 Hồng", 540, 1220, 62, INK);
    },
  },

  "li-xi": {
    label: "Phong bao",
    ...portrait,
    bg: RED,
    slots: single(110, 230, 860, 870),
    under: ({ circle }) => {
      for (let y = 40; y < 1350; y += 90) for (let x = 40; x < 1080; x += 90) circle(x, y, 7, "#d9573f");
    },
    top: ({ text, border }) => {
      border(30, 30, 1020, 1290, GOLD, 12);
      border(110, 230, 860, 870, GOLD, 16);
      text("CUNG HỶ PHÁT TÀI", 540, 135, 80, CREAM);
      text("囍", 540, 1178, 120, GOLD, { family: "serif" });
      text("Minh & Hồng", 540, 1272, 52, CREAM);
    },
  },

  "tet": {
    label: "Tết Đinh Mùi",
    ...portrait,
    bg: PAPER,
    slots: single(70, 240, 940, 880),
    top: ({ text, flower, put }) => {
      text("CHÚC MỪNG NĂM MỚI", 540, 95, 78, RED);
      text("Xuân Đinh Mùi 2027", 540, 180, 52, GREEN);
      [[60, 60, 30], [130, 130, 20], [1015, 250, 34], [950, 190, 20], [50, 1090, 30]].forEach(([x, y, r]) => flower(x, y, r, PINK));
      [[1020, 70, 28], [945, 45, 18], [45, 270, 28], [120, 225, 18]].forEach(([x, y, r]) => flower(x, y, r, "#ffd23f"));
      text("Lộc về đầy nhà", 450, 1210, 70, RED);
      text("Minh 💞 Hồng", 450, 1290, 40, INK);
      put("goat", 830, 1070, 220);
    },
  },

  "tap-chi": {
    label: "Bìa tạp chí",
    ...portrait,
    bg: INK,
    slots: single(0, 0, 1080, 1350),
    bare: true,
    top: ({ ctx, rect, text }) => {
      for (const [from, to] of [[0, 330], [1350, 930]]) {
        const fade = ctx.createLinearGradient(0, from, 0, to);
        fade.addColorStop(0, "rgba(0,0,0,0.75)");
        fade.addColorStop(1, "rgba(0,0,0,0)");
        rect(0, Math.min(from, to), 1080, Math.abs(to - from), fade);
      }
      text("CỖ LÀNG", 540, 110, 180, "#fff");
      text("Số đặc biệt · Minh ♥ Hồng", 540, 232, 42, CREAM);
      text("KHÁCH MỜI SÁNG NHẤT ĐÊM NAY", 50, 1150, 54, CREAM, { align: "left", max: 980 });
      text("Độc quyền: bí quyết ăn ba mâm", 50, 1222, 40, "#fff", { align: "left" });
      text("Dê Hồng tiết lộ ai rửa bát", 50, 1282, 40, "#fff", { align: "left" });
    },
  },

  "polaroid": {
    label: "Polaroid",
    ...portrait,
    bg: "#fffdf8",
    slots: single(70, 70, 940, 1040),
    top: ({ text, put }) => {
      text("Mèo rước Dê", 540, 1195, 82, INK);
      text("một ngày thật vui 💞", 540, 1280, 42, RED, { weight: 600 });
      put("cat", 60, 1140, 150);
      put("goat", 870, 1140, 150);
    },
  },

  "luoi-4": {
    label: "Lưới 4 ảnh",
    ...portrait,
    bg: RED,
    slots: [[50, 50, 480, 560], [550, 50, 480, 560], [50, 630, 480, 560], [550, 630, 480, 560]],
    top: ({ text, put }) => {
      text("Mèo rước Dê", 540, 1248, 70, CREAM);
      text("Minh 💞 Hồng", 540, 1315, 36, "#fff", { weight: 600 });
      put("cat", 40, 1185, 130);
      put("goat", 910, 1185, 130);
    },
  },

  "dai-4": {
    label: "Dải 4 ảnh",
    w: 720,
    h: 2160,
    bg: RED,
    slots: [0, 1, 2, 3].map((i) => [40, 40 + i * 470, 640, 450]),
    top: ({ text, put }) => {
      text("Mèo rước Dê", 360, 1975, 70, CREAM);
      text("Minh 💞 Hồng", 360, 2055, 46, "#fff", { weight: 600 });
      put("cat", 8, 1975, 120);
      put("goat", 592, 1975, 120);
    },
  },
};

// shots: ảnh đã chụp (ô cuối có thể là hình camera đang chạy); art: {cat, goat, rat, pig}
export function drawFrame(ctx, id, shots, art, font) {
  const { w, h, slots, bg, under, top, bare } = FRAMES[id];
  const pen = tools(ctx, art, font, w, h);
  pen.rect(0, 0, w, h, bg);
  under?.(pen);
  slots.forEach(([x, y, sw, sh], i) => {
    pen.rect(x, y, sw, sh, "#e8d3ae");
    if (shots[i]) drawCover(ctx, shots[i], x, y, sw, sh);
    else pen.text("📷", x + sw / 2, y + sh / 2, 90, INK);
    if (!bare) pen.border(x, y, sw, sh, INK, 8);
  });
  top(pen);
}
