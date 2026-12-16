import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioSource } from "expo-audio";
import * as Speech from "expo-speech";
import { AppState } from "react-native";
import type { AudioEngine, AudioSettings, MusicScene, SoundEffect } from "@game/engine/audio-engine/effects";
import type { Line } from "@game/engine/dialogue-engine/lines";
import { PACKED, RECORDINGS } from "./recordings";
import { unpackVoice } from "./voicePack";

const SOUNDS: Record<SoundEffect, AudioSource> = {
  button: require("../../assets/sounds/button.wav"),
  tap: require("../../assets/sounds/tap.wav"),
  addStar: require("../../assets/sounds/addStar.wav"),
  subtractStar: require("../../assets/sounds/subtractStar.wav"),
  evolving: require("../../assets/sounds/evolving.wav"),
  evolved: require("../../assets/sounds/evolved.wav"),
  visitor: require("../../assets/sounds/visitor.wav"),
  knock: require("../../assets/sounds/knock.wav"),
};

/** 由 scripts/make-music.py 產生，可以無縫循環 */
const MUSIC: Record<MusicScene, AudioSource> = {
  home: require("../../assets/music/home.wav"),
  bedroom: require("../../assets/music/bedroom.wav"),
  garden: require("../../assets/music/garden.wav"),
  space: require("../../assets/music/space.wav"),
  forest: require("../../assets/music/forest.wav"),
  sea: require("../../assets/music/sea.wav"),
  lunarNewYear: require("../../assets/music/lunarNewYear.wav"),
  lantern: require("../../assets/music/lantern.wav"),
  childrensDay: require("../../assets/music/childrensDay.wav"),
  dragonBoat: require("../../assets/music/dragonBoat.wav"),
  moonFestival: require("../../assets/music/moonFestival.wav"),
  halloween: require("../../assets/music/halloween.wav"),
  christmas: require("../../assets/music/christmas.wav"),
  encyclopedia: require("../../assets/music/encyclopedia.wav"),
  visit: require("../../assets/music/visit.wav"),
  evolution: require("../../assets/music/evolution.wav"),
  gift: require("../../assets/music/gift.wav"),
  princess: require("../../assets/music/princess.wav"),
};
/** 精靈說話或進化時，音樂壓低到這個比例 */
const MUSIC_DUCK = 0.3;
/** 進化音效播放時壓低音樂的毫秒數 */
const DUCK_FOR: Partial<Record<SoundEffect, number>> = { evolving: 4000, evolved: 2000 };
/** 每 100 毫秒音量最多變這麼多，淡入淡出約一秒 */
const FADE_STEP = 0.04;
/** 最長的錄音約 3.3 秒；超過這個時間還沒收到結束通知，就當作說完了 */
const VOICE_LIMIT_MS = 6000;
const MUSIC_CHECK_MS = 3000;

/** 只用手機內建的離線語音，不把台詞傳到網路 */
async function findVoice(): Promise<string | undefined> {
  const voices = await Speech.getAvailableVoicesAsync();
  return voices.find(
    ({ identifier, language }) =>
      /^(zh|cmn|zho)[-_](Hant[-_])?TW/i.test(language) && !/network/i.test(identifier),
  )?.identifier;
}

/** 聲音播不出來時，遊戲照常進行 */
function attempt(work: () => void) {
  try {
    work();
  } catch (error) {
    console.warn("聲音播放失敗", error);
  }
}

/** remove() 只是不再管理，release() 才會真的把資源還給手機 */
function drop(player: AudioPlayer) {
  player.pause();
  player.remove();
  player.release();
}

export function createNativeAudio(): AudioEngine {
  let settings: AudioSettings = {
    soundEnabled: true,
    soundVolume: 0.8,
    voiceEnabled: true,
    voiceVolume: 0.8,
    musicEnabled: true,
    musicVolume: 0.4,
  };
  // 先載入好，按下去才不會慢半拍
  const players = new Map<SoundEffect, AudioPlayer>(
    (Object.entries(SOUNDS) as [SoundEffect, AudioSource][]).map(([name, source]) => [
      name,
      createAudioPlayer(source),
    ]),
  );
  // 音效和爸媽正在聽的音樂可以同時播放。
  // 和其他遊戲一樣由媒體音量控制：手機開震動時也有聲音，要安靜就在家長模式關掉
  void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" }).catch(
    (error: unknown) => console.warn("音效模式設定失敗", error),
  );

  let voice = findVoice().catch(() => undefined);
  /** 目前這次說話；停止或被取代後，舊的結束通知不再有作用 */
  let current: { until: number; stop(): void } | undefined;

  function hush() {
    const playing = current;
    current = undefined;
    playing?.stop();
  }

  /**
   * 錄音全部用同一個播放器輪流播。expo-audio 的 remove() 不會釋放手機的播放資源，
   * 每句話都開新的播放器，說久了資源用完就會沒聲音，甚至整個卡住。
   */
  const speaker = createAudioPlayer(null);
  /** 換新句子後，上一句遲到的「播完了」不能算在新句子頭上 */
  let started = false;
  speaker.addListener("playbackStatusUpdate", ({ playing, didJustFinish }) => {
    if (playing) started = true;
    if (didJustFinish && started && current?.stop === stopSpeaker) current = undefined;
  });
  function stopSpeaker() {
    speaker.pause();
  }

  function playRecording(source: AudioSource) {
    current = { until: Date.now() + VOICE_LIMIT_MS, stop: stopSpeaker };
    started = false;
    speaker.pause();
    speaker.replace(source);
    speaker.volume = settings.voiceVolume;
    speaker.play();
  }

  async function playPacked(line: Line) {
    const session = { until: Date.now() + VOICE_LIMIT_MS, stop() {} };
    current = session;
    try {
      const uri = await unpackVoice(line.id);
      // 取出錄音的時候，可能已經換說別句了
      if (current === session) playRecording({ uri });
    } catch (error) {
      console.warn("單字語音播放失敗", error);
      if (current === session) await playDeviceVoice(line);
    }
  }

  async function playDeviceVoice(line: Line) {
    const session = { until: Date.now() + VOICE_LIMIT_MS, stop: () => void Speech.stop() };
    current = session;
    const done = () => {
      if (current === session) current = undefined;
    };
    const identifier = await voice;
    if (current !== session) return;
    if (!identifier) {
      // 語音資料可能剛裝好，下一句再找一次
      voice = findVoice().catch(() => undefined);
      return done();
    }
    Speech.speak(line.text, {
      voice: identifier,
      language: "zh-TW",
      pitch: 1.5,
      volume: settings.voiceVolume,
      onDone: done,
      onStopped: done,
      onError: done,
    });
  }

  /** 正在播或正在淡出的音樂；曲子多，要播才載入 */
  const tracks = new Map<MusicScene, { player: AudioPlayer; level: number }>();
  /** 畫面要求的音樂，最後要求的優先；都沒有時播 home */
  const requested: { scene: MusicScene }[] = [];
  let appActive = AppState.currentState === "active";
  let duckedUntil = 0;
  let checkMusicAt = 0;

  // 每首的音量慢慢靠近目標值：換畫面時交叉淡入淡出、說話時壓低、離開 App 時淡出並暫停
  function mixMusic() {
    const now = Date.now();
    // 沒收到「說完了」的通知時也要放行，否則之後都不會說話，音樂也一直壓低
    if (current && now > current.until) hush();
    const scene = requested.at(-1)?.scene ?? "home";
    const ducked = current !== undefined || now < duckedUntil;
    const loudness = appActive && settings.musicEnabled ? settings.musicVolume * (ducked ? MUSIC_DUCK : 1) : 0;
    if (loudness > 0 && !tracks.has(scene)) {
      const player = createAudioPlayer(MUSIC[scene]);
      player.loop = true;
      player.volume = 0;
      tracks.set(scene, { player, level: 0 });
    }
    // 拔耳機、來電或其他 App 會讓系統暫停音樂，隔幾秒看一次，停了就接著播
    const check = now >= checkMusicAt;
    if (check) checkMusicAt = now + MUSIC_CHECK_MS;
    for (const [name, track] of tracks) {
      const target = name === scene ? loudness : 0;
      if (target === track.level) {
        if (check && target > 0 && !track.player.playing) track.player.play();
        continue;
      }
      const gap = target - track.level;
      const silent = track.level === 0;
      track.level = Math.abs(gap) <= FADE_STEP ? target : track.level + Math.sign(gap) * FADE_STEP;
      track.player.volume = track.level;
      if (track.level > 0) {
        if (silent) track.player.play();
      } else if (name === "home" || name === scene) {
        // 首頁音樂留著，回來時接著上次的地方播
        track.player.pause();
      } else {
        tracks.delete(name);
        drop(track.player);
      }
    }
  }
  let musicRestsUntil = 0;
  setInterval(() => {
    if (Date.now() < musicRestsUntil) return;
    try {
      mixMusic();
    } catch (error) {
      // 聲音出問題不能讓遊戲停下來；休息一下再重新載入
      console.warn("背景音樂播放失敗", error);
      musicRestsUntil = Date.now() + 10_000;
      const broken = [...tracks.values()];
      tracks.clear();
      for (const { player } of broken) attempt(() => drop(player));
    }
  }, 100);

  AppState.addEventListener("change", (state) => {
    appActive = state === "active";
    checkMusicAt = 0;
    if (!appActive) hush();
  });

  return {
    unlock() {},
    configure(next) {
      settings = next;
      if (!next.voiceEnabled) hush();
    },
    play(effect) {
      const player = players.get(effect);
      if (!player || !settings.soundEnabled) return;
      const duck = DUCK_FOR[effect];
      if (duck) duckedUntil = Math.max(duckedUntil, Date.now() + duck);
      attempt(() => {
        player.volume = settings.soundVolume;
        void player.seekTo(0).catch(() => undefined);
        player.play();
      });
    },
    speak(line, important) {
      if (!settings.voiceEnabled) return;
      if (current) {
        if (!important) return;
        hush();
      }
      const recording = RECORDINGS[line.id];
      if (recording) attempt(() => playRecording(recording));
      else void (line.id in PACKED ? playPacked(line) : playDeviceVoice(line)).catch(() => (current = undefined));
    },
    hush,
    music(scene) {
      const request = { scene };
      requested.push(request);
      return () => {
        const index = requested.indexOf(request);
        if (index >= 0) requested.splice(index, 1);
      };
    },
  };
}
