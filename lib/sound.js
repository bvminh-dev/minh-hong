"use client";
// Âm thanh tự tổng hợp và rung cho các trò tương tác. Gọi: fx("meow", 40)
const KEY = "mrd-tat-tieng";
let ctx, noiseBuffer, muted, gong;

export function isMuted() {
  if (muted === undefined) {
    try {
      muted = localStorage.getItem(KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem(KEY, value ? "1" : "0");
  } catch {}
  if (value) gong?.pause();
}

const touched = () => navigator.userActivation?.hasBeenActive ?? true;

function audio() {
  // iPhone (iOS 17 trở lên): phát cả khi đang gạt im lặng.
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  return ctx;
}

// iPhone chỉ mở loa trong cú chạm, nên đánh thức ở mọi cú chạm để tiếng phát sau đó (khi cuộn, đếm ngược) vẫn kêu.
if (typeof window !== "undefined") {
  const wake = () => !isMuted() && audio();
  addEventListener("pointerup", wake, true);
  addEventListener("keydown", wake, true);
}

// Chưa chạm trang mà xếp tiếng vào hàng thì lát nữa chúng phát dồn một lượt, nên bỏ qua.
const silent = () => isMuted() || !(touched() || ctx?.state === "running");

// Một nốt nhạc, có thể trượt cao độ từ freq sang `to`.
function tone(freq, start, length, { type = "sine", volume = 0.2, to } = {}) {
  if (silent()) return;
  const a = audio();
  const osc = a.createOscillator();
  const gain = a.createGain();
  const at = a.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(a.destination);
  osc.start(at);
  osc.stop(at + length);
}

// Tiếng ồn đã lọc: lách cách, sột soạt, nổ.
function noise(start, length, { volume = 0.2, freq = 3000, type = "highpass" } = {}) {
  if (silent()) return;
  const a = audio();
  if (!noiseBuffer) {
    noiseBuffer = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const source = a.createBufferSource();
  const filter = a.createBiquadFilter();
  const gain = a.createGain();
  const at = a.currentTime + start;
  source.buffer = noiseBuffer;
  filter.type = type;
  filter.frequency.value = freq;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  source.connect(filter).connect(gain).connect(a.destination);
  source.start(at, Math.random() * 0.5);
  source.stop(at + length);
}

// Tiếng kêu con vật: sóng răng cưa đi theo đường cao độ, lọc cho giống giọng.
function voice(start, length, pitches, { formant = 1200, volume = 0.3, tremble = 0 } = {}) {
  if (silent()) return;
  const a = audio();
  const osc = a.createOscillator();
  const filter = a.createBiquadFilter();
  const gain = a.createGain();
  const at = a.currentTime + start;
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(pitches[0], at);
  pitches.slice(1).forEach((p, i) => osc.frequency.linearRampToValueAtTime(p, at + (length * (i + 1)) / (pitches.length - 1)));
  filter.type = "bandpass";
  filter.frequency.value = formant;
  filter.Q.value = 1.5;
  gain.gain.setValueAtTime(0.001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  if (tremble) {
    const lfo = a.createOscillator();
    const depth = a.createGain();
    lfo.frequency.value = tremble;
    depth.gain.value = pitches[0] * 0.08;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(at);
    lfo.stop(at + length);
  }
  osc.connect(filter).connect(gain).connect(a.destination);
  osc.start(at);
  osc.stop(at + length);
}

const notes = (list, gap, length, options) => list.forEach((f, i) => tone(f, i * gap, length, options));

const SOUNDS = {
  meow: () => voice(0, 0.6, [520, 880, 760, 430], { formant: 1300, volume: 0.45 }),
  baa: () => voice(0, 0.7, [340, 360, 300], { formant: 900, volume: 0.45, tremble: 13 }),
  oink: () => [0, 0.18].forEach((t) => voice(t, 0.15, [230, 150], { formant: 600, volume: 0.6 })),
  squeak: () => [0, 0.09].forEach((t) => tone(1800, t, 0.07, { type: "square", volume: 0.05, to: 2700 })),
  chirp: () => [0, 0.11, 0.22, 0.4].forEach((t) => tone(2300, t, 0.08, { volume: 0.15, to: 3600 })),
  ting: () => {
    tone(1319, 0, 0.25, { volume: 0.22 });
    tone(1976, 0.06, 0.3, { volume: 0.14 });
  },
  happy: () => notes([523, 659, 784, 1047], 0.09, 0.28, { type: "triangle" }),
  fanfare: () => {
    notes([523, 523, 523], 0.13, 0.12, { type: "square", volume: 0.09 });
    notes([698, 880, 1047], 0.18, 0.5, { type: "triangle", volume: 0.18 });
  },
  nope: () => tone(220, 0, 0.45, { type: "sawtooth", volume: 0.15, to: 80 }),
  sad: () => [392, 370, 349, 311].forEach((f, i) => tone(f, i * 0.28, i === 3 ? 0.7 : 0.26, { type: "sawtooth", volume: 0.1, to: f * 0.93 })),
  whistle: () => [0, 0.2].forEach((t) => tone(2000, t, 0.16, { volume: 0.18, to: 2600 })),
  pop: () => {
    tone(600, 0, 0.12, { volume: 0.4, to: 120 });
    noise(0, 0.05, { volume: 0.25, freq: 1500 });
  },
  thud: () => tone(130, 0, 0.18, { volume: 0.4, to: 60 }),
  drum: () => {
    tone(140, 0, 0.3, { volume: 0.5, to: 55 });
    noise(0, 0.06, { volume: 0.15, freq: 900, type: "lowpass" });
  },
  horn: () => notes([392, 440, 523, 440, 523, 587, 523], 0.22, 0.24, { type: "sawtooth", volume: 0.08 }),
  crackers: () => {
    for (let i = 0; i < 28; i++) noise(i * 0.07 + Math.random() * 0.05, 0.08, { volume: 0.5, freq: 500 + Math.random() * 3000 });
  },
  rattle: () => {
    for (let i = 0; i < 16; i++) noise(i * 0.085, 0.04, { volume: 0.35, freq: 1800 + (i % 3) * 500, type: "bandpass" });
  },
  chime: () => notes([1568, 2093, 1760, 2637], 0.09, 0.9, { volume: 0.13 }),
  beep: () => tone(880, 0, 0.15, { type: "square", volume: 0.1 }),
  shutter: () => {
    noise(0, 0.05, { volume: 0.5, freq: 2500 });
    noise(0.09, 0.07, { volume: 0.4, freq: 1500 });
  },
  swish: () => [1047, 1568].forEach((f, i) => tone(f, i * 0.07, 0.18, { volume: 0.07 })),
};

// Rung: Android hỗ trợ, Safari trên iPhone thì không.
export function vibrate(pattern) {
  if (touched()) navigator.vibrate?.(pattern);
}

export function fx(name, pattern) {
  SOUNDS[name]();
  if (pattern) vibrate(pattern);
}

// Rung màn hình: iPhone không rung máy được thì vẫn thấy chấn động.
export function shake(el) {
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const steps = [0, -9, 8, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` }));
  el.animate(steps, { duration: 450 });
}

// Hoan hô: vỗ tay rào rào, cả đám "yêêê" rồi kèn giấy toe toe. Mỗi hồi một cao độ.
export function cheer(n = 0) {
  for (let i = 0; i < 90; i++) {
    const t = Math.random() * 1.6;
    noise(t, 0.035, { volume: 0.3 + 0.6 * Math.sin((t / 1.6) * Math.PI), freq: 900 + Math.random() * 1800, type: "bandpass" });
  }
  const base = [300, 340, 380][n % 3];
  [1, 1.26, 1.5, 0.75, 1.34].forEach((ratio, i) => {
    const f = base * ratio;
    voice(i * 0.04, 1.2, [f, f * 1.55, f * 1.5, f * 1.15], { formant: 800 + i * 200, volume: 0.32 });
  });
  [523, 659, 784].forEach((f, i) => tone(f, 1 + i * 0.14, i === 2 ? 0.45 : 0.12, { type: "square", volume: 0.16 }));
  vibrate([60, 40, 60, 40, 160]);
}

// Thử xem trình duyệt có cho phát tiếng mà chưa cần chạm không.
export async function canAutoplay() {
  const probe = new (window.AudioContext || window.webkitAudioContext)();
  probe.resume().catch(() => {}); // đóng loa thử khi còn chờ thì lệnh này báo lỗi, bỏ qua
  await new Promise((done) => setTimeout(done, 300));
  const allowed = probe.state === "running";
  probe.close();
  return allowed;
}

// Chiêng phát bằng file âm thanh: iPhone đang gạt im lặng vẫn kêu (Web Audio thì không).
// File tạo bằng scripts/make-gong.mjs.
export function gongSound() {
  if (!gong) {
    gong = new Audio("/gong.wav");
    gong.preload = "auto";
  }
  return gong;
}

// Thời điểm (giây, tính trong file) dùi bắt đầu vung. Tiếng kêu vang sau đó 0,18 giây, đúng lúc dùi chạm.
export const GONG_BEATS = [0, 0.4, 0.8];
