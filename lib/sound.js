"use client";
// Âm thanh tự tổng hợp, không cần file nhạc.
let ctx;
const audio = () => {
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  return ctx;
};

// Thử xem trình duyệt có cho phát tiếng mà chưa cần chạm không.
export async function canAutoplay() {
  const probe = new (window.AudioContext || window.webkitAudioContext)();
  probe.resume();
  await new Promise((done) => setTimeout(done, 300));
  const allowed = probe.state === "running";
  probe.close();
  return allowed;
}

function tone(freq, start, length, type = "sine", volume = 0.2) {
  const a = audio();
  const osc = a.createOscillator();
  const gain = a.createGain();
  const at = a.currentTime + start;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(a.destination);
  osc.start(at);
  osc.stop(at + length);
}

// Chiêng phát bằng file âm thanh: iPhone đang gạt im lặng vẫn kêu (Web Audio thì không).
// File tạo bằng scripts/make-gong.mjs.
let gong;
export function gongSound() {
  if (!gong) {
    gong = new Audio("/gong.wav");
    gong.preload = "auto";
  }
  return gong;
}

// Thời điểm (giây, tính trong file) dùi bắt đầu vung. Tiếng kêu vang sau đó 0,18 giây, đúng lúc dùi chạm.
export const GONG_BEATS = [0, 0.4, 0.8];

export function playHorn() {
  [392, 440, 523, 440, 523, 587, 523].forEach((f, i) => tone(f, i * 0.22, 0.24, "sawtooth", 0.08));
}

export function playCrackers() {
  for (let i = 0; i < 24; i++) tone(80 + Math.random() * 900, i * 0.07 + Math.random() * 0.04, 0.05, "square", 0.1);
}
