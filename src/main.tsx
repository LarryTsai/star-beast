import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import { App } from "./app/App";
import { createCloudSync } from "./cloud/cloudSync";
import { connectToCloud } from "./cloud/connect";
import { loadCreatureArt } from "./components/creatureArt";
import { createAudioEngine } from "./engine/audio-engine/audio";
import { openStarBeastDb } from "./storage/database";
import { createGameRepository } from "./storage/repositories/gameRepository";
import "./app/app.css";
import "./components/creature.css";
import "./features/evolution-system/ceremony.css";
import "./app/tablet.css";

const root = createRoot(document.getElementById("root")!);

const STARTUP_WAIT_MS = 4000;

async function start() {
  const artReady = loadCreatureArt();
  const repository = createGameRepository(await openStarBeastDb());
  const cloud = createCloudSync(repository, connectToCloud);
  const { linkedUid } = (await repository.readForSync()).state;
  if (linkedUid && cloud.available) {
    root.render(
      <main className="load-error" role="status">
        <p>正在拿最新的進度…</p>
      </main>,
    );
  }
  // 先拿到雲端進度再開始；離線會立刻通過，網路太慢就先用這台的資料，同步在背景繼續
  await Promise.race([cloud.start(), new Promise((done) => setTimeout(done, STARTUP_WAIT_MS))]);
  const initial = await repository.load();
  const audio = createAudioEngine();
  await artReady;
  root.render(
    <StrictMode>
      <App repository={repository} initial={initial} audio={audio} cloud={cloud} />
    </StrictMode>,
  );
  // 請瀏覽器不要在空間不足時清掉遊戲資料；被拒絕時遊戲仍可使用
  void navigator.storage?.persist?.();
}

registerSW({ immediate: true });
start().catch((error: unknown) => {
  console.error(error);
  root.render(
    <main className="load-error">
      <h1>星獸樂園打不開</h1>
      <p>無法讀取這台裝置上的遊戲資料。請確認不是使用無痕模式，再重新整理一次。</p>
      <button className="button primary" onClick={() => location.reload()}>
        重新整理
      </button>
    </main>,
  );
});
