// 把遊戲音效轉成 WAV，讓 App 用原生播放器播放。音效有改時執行：npm run sounds
import { mkdirSync, writeFileSync } from "node:fs";
import { EFFECTS } from "../../src/engine/audio-engine/effects.ts";

const RATE = 44100;
/** 單音最大音量；多個音重疊時仍不會爆音 */
const PEAK = 0.32;
const ATTACK = 0.015;
const folder = new URL("../assets/sounds/", import.meta.url);
mkdirSync(folder, { recursive: true });

for (const [name, notes] of Object.entries(EFFECTS)) {
  const seconds = Math.max(...notes.map((n) => n.at + n.length)) + 0.05;
  const mix = new Float64Array(Math.ceil(seconds * RATE));
  for (const { at, hz, toHz = hz, length, shape = "sine", level = 1 } of notes) {
    let phase = 0;
    for (let i = 0; i < length * RATE; i++) {
      const t = i / RATE;
      phase += (hz * (toHz / hz) ** (t / length)) / RATE;
      const wave =
        shape === "triangle"
          ? 4 * Math.abs(((phase + 0.75) % 1) - 0.5) - 1
          : Math.sin(2 * Math.PI * phase);
      const volume = t < ATTACK ? t / ATTACK : 1 - (t - ATTACK) / (length - ATTACK);
      mix[Math.floor(at * RATE) + i] += wave * volume * level * PEAK;
    }
  }
  const wav = Buffer.alloc(44 + mix.length * 2);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + mix.length * 2, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(mix.length * 2, 40);
  mix.forEach((v, i) => wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  writeFileSync(new URL(`${name}.wav`, folder), wav);
  console.log(name, `${seconds.toFixed(2)} 秒`);
}
