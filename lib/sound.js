"use client";
// Âm thanh tự tổng hợp, không cần file nhạc.
let ctx;
const audio = () => {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  return ctx;
};

// Thử xem trình duyệt có cho phát tiếng mà chưa cần chạm không.
export async function canAutoplay() {
  const a = audio();
  await new Promise((done) => setTimeout(done, 300));
  return a.state === "running";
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

// Một tiếng "keng" trong như chuông, cao độ hơi nảy lên cho tếu.
function bell(freq, start, length, volume) {
  const a = audio();
  const at = a.currentTime + start;
  // Âm càng cao tắt càng nhanh, nghe trong và không bị chói.
  [[1, 1, 1], [2, 0.35, 0.6], [3.01, 0.15, 0.35]].forEach(([ratio, level, decay]) => {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.frequency.setValueAtTime(freq * ratio * 0.94, at);
    osc.frequency.exponentialRampToValueAtTime(freq * ratio, at + 0.07);
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.exponentialRampToValueAtTime(volume * level * 2, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length * decay);
    osc.connect(gain).connect(a.destination);
    osc.start(at);
    osc.stop(at + length * decay);
  });
}

// Ba tiếng vui dần: cao dần Đô, Mi, Son, tiếng cuối rải chuông leng keng.
export const GONG_BEATS = [0, 0.4, 0.8];

export function playGong(delay = 0) {
  const [first, second, last] = GONG_BEATS.map((t) => t + delay);
  bell(523, first, 0.7, 0.2);
  bell(659, second, 0.7, 0.22);
  bell(988, second + 0.14, 0.4, 0.1);
  bell(784, last, 1.6, 0.24);
  [1047, 1319, 1568, 2093].forEach((freq, i) => bell(freq, last + 0.1 + i * 0.09, 0.8, 0.1));
}

export function playHorn() {
  [392, 440, 523, 440, 523, 587, 523].forEach((f, i) => tone(f, i * 0.22, 0.24, "sawtooth", 0.08));
}

export function playCrackers() {
  for (let i = 0; i < 24; i++) tone(80 + Math.random() * 900, i * 0.07 + Math.random() * 0.04, 0.05, "square", 0.1);
}
