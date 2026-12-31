// Tạo public/gong.wav (tiếng "keng, keng keng, kengg"). Sửa tiếng xong chạy: node scripts/make-gong.mjs
import { writeFileSync } from "node:fs";

const RATE = 22050;
const LEAD = 0.18; // khoảng lặng cho dùi vung tới mặt chiêng, khớp với animation trong globals.css
const out = new Float32Array(Math.round(RATE * 2.9));

// Một tiếng "keng" trong như chuông, cao độ hơi nảy lên cho tếu.
function bell(freq, start, length, volume) {
  // Âm càng cao tắt càng nhanh, nghe trong và không bị chói.
  for (const [ratio, level, decay] of [[1, 1, 1], [2, 0.35, 0.6], [3.01, 0.15, 0.35]]) {
    const peak = volume * level;
    const end = length * decay;
    const from = Math.round(start * RATE);
    let phase = 0;
    for (let i = 0; i < end * RATE && from + i < out.length; i++) {
      const t = i / RATE;
      const bend = t < 0.07 ? 0.94 ** (1 - t / 0.07) : 1;
      phase += (2 * Math.PI * freq * ratio * bend) / RATE;
      const gain = t < 0.01 ? 0.001 * (peak / 0.001) ** (t / 0.01) : peak * (0.001 / peak) ** ((t - 0.01) / (end - 0.01));
      out[from + i] += Math.sin(phase) * gain;
    }
  }
}

// Vui dần: Đô, Mi, Son, tiếng cuối rải chuông leng keng.
const [first, second, last] = [0, 0.4, 0.8].map((t) => t + LEAD);
bell(523, first, 0.7, 0.2);
bell(659, second, 0.7, 0.22);
bell(988, second + 0.14, 0.4, 0.1);
bell(784, last, 1.6, 0.24);
[1047, 1319, 1568, 2093].forEach((freq, i) => bell(freq, last + 0.1 + i * 0.09, 0.8, 0.1));

// Đẩy âm lượng lên gần mức tối đa cho loa điện thoại.
const loudest = out.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
const wav = Buffer.alloc(44 + out.length * 2);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + out.length * 2, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20); // PCM
wav.writeUInt16LE(1, 22); // mono
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(out.length * 2, 40);
out.forEach((v, i) => wav.writeInt16LE(Math.round((v / loudest) * 0.92 * 32767), 44 + i * 2));
writeFileSync(new URL("../public/gong.wav", import.meta.url), wav);
console.log("public/gong.wav", wav.length, "bytes, đỉnh gốc", loudest.toFixed(2));
