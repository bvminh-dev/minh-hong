// Nhân vật và sticker vẽ bằng SVG: viền nét đậm, màu kiểu Đông Hồ.
const INK = "#2b1a12", RED = "#d63a2f", GOLD = "#f2b632", GREEN = "#3f8f5f", PINK = "#ef7f9c";
const s = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

const eyes = (y, dx = 24) =>
  [100 - dx, 100 + dx]
    .map((x) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="9" fill="${INK}"/><circle cx="${x + 2}" cy="${y - 3}" r="3" fill="#fff"/>`)
    .join("");
const blush = (y, dx = 42) =>
  [100 - dx, 100 + dx].map((x) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="7" fill="${PINK}" opacity=".65"/>`).join("");
const robe = (fill, trim) => `
  <path d="M60 150 Q100 135 140 150 L162 228 Q100 242 38 228 Z" fill="${fill}" ${s}/>
  <path d="M100 148 L122 168 L122 232" fill="none" stroke="${trim}" stroke-width="6" stroke-linecap="round"/>
  <circle cx="118" cy="172" r="4" fill="${trim}"/><circle cx="122" cy="192" r="4" fill="${trim}"/>
  <ellipse cx="55" cy="190" rx="13" ry="16" fill="${fill}" ${s}/>
  <ellipse cx="145" cy="190" rx="13" ry="16" fill="${fill}" ${s}/>`;

const catEars = `
  <path d="M40 75 L38 18 L84 46 Z M160 75 L162 18 L116 46 Z" fill="#f6a53b" ${s}/>
  <path d="M48 56 L48 34 L68 46 Z M152 56 L152 34 L132 46 Z" fill="${PINK}"/>`;
const goatHorns = `<path d="M68 48 Q48 4 22 22 Q42 26 50 54 Z M132 48 Q152 4 178 22 Q158 26 150 54 Z" fill="#d9a75f" ${s}/>`;
const brideHat = `<path d="M44 72 Q100 8 156 72 Q100 48 44 72 Z" fill="${RED}" ${s}/><circle cx="100" cy="45" r="8" fill="${GOLD}" ${s}/>`;

const parts = {
  cat: () => `${robe(RED, GOLD)}${catEars}
    <ellipse cx="100" cy="96" rx="68" ry="58" fill="#f6a53b" ${s}/>
    <ellipse cx="100" cy="122" rx="34" ry="24" fill="#fff3da"/>
    <path d="M48 56 Q100 18 152 56 L148 68 Q100 40 52 68 Z" fill="#23366b" ${s}/>
    ${eyes(96)}${blush(118, 46)}
    <path d="M93 112 h14 l-7 8 Z" fill="${PINK}" ${s}/>
    <path d="M86 126 q7 9 14 0 q7 9 14 0" fill="none" ${s}/>
    <path d="M58 116 l-36 -8 M58 126 l-36 6 M142 116 l36 -8 M142 126 l36 6" fill="none" ${s}/>`,
  goat: () => `${robe(PINK, "#fff3da")}${goatHorns}
    <ellipse cx="36" cy="102" rx="28" ry="13" transform="rotate(28 36 102)" fill="#fff6e6" ${s}/>
    <ellipse cx="164" cy="102" rx="28" ry="13" transform="rotate(-28 164 102)" fill="#fff6e6" ${s}/>
    <ellipse cx="100" cy="98" rx="56" ry="60" fill="#fff6e6" ${s}/>
    ${brideHat}${eyes(94, 22)}
    <path d="M68 84 l-9 -6 M71 81 l-6 -9 M132 84 l9 -6 M129 81 l6 -9" fill="none" ${s}/>
    ${blush(116, 36)}
    <ellipse cx="100" cy="124" rx="26" ry="18" fill="#f6dcc4" ${s}/>
    <path d="M91 118 v4 M109 118 v4 M88 130 q12 10 24 0" fill="none" ${s}/>`,
  pig: () => `${robe(GREEN, GOLD)}
    <path d="M44 70 L34 26 L82 46 Z M156 70 L166 26 L118 46 Z" fill="#f7a8b4" ${s}/>
    <ellipse cx="100" cy="98" rx="66" ry="58" fill="#f9bcc4" ${s}/>
    ${eyes(84, 30)}${blush(116, 48)}
    <ellipse cx="100" cy="112" rx="28" ry="19" fill="#f28fa0" ${s}/>
    <ellipse cx="90" cy="112" rx="4" ry="7" fill="${INK}"/><ellipse cx="110" cy="112" rx="4" ry="7" fill="${INK}"/>
    <path d="M80 138 q20 14 40 0" fill="none" ${s}/>`,
  rat: () => `
    <path d="M140 205 Q192 215 178 160" fill="none" ${s}/>
    ${robe("#4a78b8", GOLD)}
    <circle cx="50" cy="56" r="32" fill="#b9aea6" ${s}/><circle cx="150" cy="56" r="32" fill="#b9aea6" ${s}/>
    <circle cx="50" cy="56" r="17" fill="${PINK}"/><circle cx="150" cy="56" r="17" fill="${PINK}"/>
    <path d="M100 42 C160 42 164 108 138 132 Q100 172 62 132 C36 108 40 42 100 42 Z" fill="#cfc5bc" ${s}/>
    ${eyes(96, 22)}${blush(118, 36)}
    <circle cx="100" cy="130" r="9" fill="${PINK}" ${s}/>
    <path d="M92 144 h16 v10 h-16 Z M100 144 v10" fill="#fff" ${s}/>`,
};

export const STICKERS = {
  "tai-meo": {
    label: "Tai mèo",
    box: "14 8 172 80",
    body: `<path d="M18 84 Q22 40 36 12 Q66 30 82 62 Q48 66 18 84 Z M182 84 Q178 40 164 12 Q134 30 118 62 Q152 66 182 84 Z" fill="#f6a53b" ${s}/>
    <path d="M32 68 Q34 46 41 30 Q56 42 66 56 Q48 60 32 68 Z M168 68 Q166 46 159 30 Q144 42 134 56 Q152 60 168 68 Z" fill="${PINK}"/>`,
  },
  "sung-de": { label: "Sừng dê", box: "16 6 168 54", body: goatHorns },
  ria: {
    label: "Ria mèo",
    box: "14 96 172 46",
    body: `<path d="M80 116 l-60 -14 M80 122 l-62 2 M80 128 l-58 10 M120 116 l60 -14 M120 122 l62 2 M120 128 l58 10" fill="none" ${s}/><path d="M91 112 h18 l-9 12 Z" fill="${PINK}" ${s}/>`,
  },
  "khan-vanh": { label: "Khăn vành", box: "36 30 128 48", body: brideHat },
  "chu-hy": {
    label: "Chữ Hỷ",
    box: "0 0 100 100",
    body: `<rect x="4" y="4" width="92" height="92" rx="20" fill="${RED}" stroke="${GOLD}" stroke-width="6"/><text x="50" y="71" font-size="62" text-anchor="middle" fill="#ffe9a8" font-family="serif" font-weight="bold">囍</text>`,
  },
};

const wrap = (box, body) => {
  const [, , w, h] = box.split(" ").map(Number);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w * 4}" height="${h * 4}">${body}</svg>`;
};

export const characterSvg = (name) => wrap("0 0 200 244", parts[name]());
export const stickerSvg = (name) => wrap(STICKERS[name].box, STICKERS[name].body);
