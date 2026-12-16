import type { Line } from "../dialogue-engine/lines";
import { EFFECTS, type AudioEngine, type AudioSettings } from "./effects";

export type { AudioEngine } from "./effects";

/** 把錄音檔放進 assets/audio/voice，檔名為台詞 ID，即會自動使用 */
const RECORDINGS = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../../assets/audio/voice/*.{mp3,m4a}", {
      eager: true,
      query: "?url",
      import: "default",
    }),
  ).map(([path, url]) => [path.split("/").at(-1)!.replace(/\.\w+$/, ""), url]),
);

export function createAudioEngine(): AudioEngine {
  let context: AudioContext | undefined;
  let settings: AudioSettings = {
    soundEnabled: true,
    soundVolume: 0.8,
    voiceEnabled: true,
    voiceVolume: 0.8,
    // 網頁版沒有背景音樂，只有 Android 版會播
    musicEnabled: false,
    musicVolume: 0,
  };
  const recordings = new Map<string, Promise<AudioBuffer>>();
  /** 目前這次說話；停止或被取代後，舊的結束通知不再有作用 */
  let current: { stop(): void } | undefined;

  function hush() {
    const playing = current;
    current = undefined;
    playing?.stop();
  }

  function playRecording(ctx: AudioContext, line: Line, url: string) {
    let source: AudioBufferSourceNode | undefined;
    const session = { stop: () => source?.stop() };
    current = session;
    const finish = () => {
      if (current === session) current = undefined;
    };
    let buffer = recordings.get(line.id);
    if (!buffer) {
      buffer = fetch(url)
        .then((response) => response.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes));
      recordings.set(line.id, buffer);
    }
    buffer.then(
      (decoded) => {
        if (current !== session) return;
        source = ctx.createBufferSource();
        source.buffer = decoded;
        const gain = ctx.createGain();
        gain.gain.value = settings.voiceVolume;
        source.connect(gain).connect(ctx.destination);
        source.onended = finish;
        source.start();
      },
      (error: unknown) => {
        console.warn(`語音 ${line.id} 無法播放`, error);
        recordings.delete(line.id);
        finish();
      },
    );
  }

  /** 還沒有錄音時，用裝置內建的台灣中文語音暫代；只用離線語音，不連到雲端 */
  function playDeviceVoice(line: Line) {
    const synth = window.speechSynthesis as SpeechSynthesis | undefined;
    const voice = synth
      ?.getVoices()
      .find((v) => v.localService && v.lang.replace("_", "-").startsWith("zh-TW"));
    if (!synth || !voice) return;
    const utterance = new SpeechSynthesisUtterance(line.text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.volume = settings.voiceVolume;
    utterance.pitch = 1.5;
    const session = { stop: () => synth.cancel() };
    current = session;
    utterance.onend = utterance.onerror = () => {
      if (current === session) current = undefined;
    };
    synth.speak(utterance);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      hush();
      void context?.suspend();
    } else {
      void context?.resume();
    }
  });

  return {
    unlock() {
      context ??= new AudioContext();
      if (context.state !== "running") void context.resume();
    },
    configure(next) {
      settings = next;
      if (!next.voiceEnabled) hush();
    },
    play(effect) {
      if (!context || !settings.soundEnabled) return;
      const start = context.currentTime;
      for (const { at, hz, toHz, length, shape = "sine", level = 1 } of EFFECTS[effect]) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const begin = start + at;
        oscillator.type = shape;
        oscillator.frequency.setValueAtTime(hz, begin);
        if (toHz) oscillator.frequency.exponentialRampToValueAtTime(toHz, begin + length);
        // 最大音量壓在 0.2 以內，避免多個音同時播放時刺耳
        gain.gain.setValueAtTime(0, begin);
        gain.gain.linearRampToValueAtTime(0.2 * level * settings.soundVolume, begin + 0.015);
        gain.gain.linearRampToValueAtTime(0, begin + length);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(begin);
        oscillator.stop(begin + length);
      }
    },
    speak(line, important) {
      if (!context || !settings.voiceEnabled) return;
      if (current) {
        if (!important) return;
        hush();
      }
      const url = RECORDINGS[line.id];
      if (url) playRecording(context, line, url);
      else playDeviceVoice(line);
    },
    hush,
    music: () => () => {},
  };
}
