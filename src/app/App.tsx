import { useEffect, useRef, useState } from "react";
import type { CloudSync } from "../cloud/cloudSync";
import { useCloud } from "../cloud/useCloud";
import { creatureById } from "../features/creature-system/creatures";
import { EvolutionCeremony } from "../features/evolution-system/EvolutionCeremony";
import { CreatureStage } from "../components/CreatureStage";
import { EvolutionProgress } from "../components/EvolutionProgress";
import { LongPressButton } from "../components/LongPressButton";
import { ParentGate } from "../components/ParentGate";
import { StarCounter } from "../components/StarCounter";
import { NameDialog } from "../features/creature-system/NameDialog";
import { powerOf } from "../features/creature-system/power";
import { useCreature, type CreatureControl } from "../features/creature-system/useCreature";
import { Encyclopedia } from "../features/encyclopedia/Encyclopedia";
import { ParentPanel } from "../features/parent-settings/ParentPanel";
import { GiftOpening } from "../features/room/GiftOpening";
import { RoomBackdrop } from "../features/room/RoomBackdrop";
import { RoomView } from "../features/room/RoomView";
import { ToyLayer } from "../features/room/ToyLayer";
import { TOYS, waitingToys, type Toy } from "../features/room/toys";
import { GiftBox } from "../features/star-collection/GiftBox";
import { GiftPill } from "../features/star-collection/GiftPill";
import { starsCollected } from "../features/star-collection/collection";
import { StarCollection, StarPanels } from "../features/star-collection/StarCollection";
import { SubtractDialog } from "../features/star-system/SubtractDialog";
import { useGame, type GameListener } from "../features/star-system/useGame";
import type { AudioEngine } from "../engine/audio-engine/audio";
import { TABLET, useMediaQuery } from "../shared/useMediaQuery";
import { applyMotionSetting } from "../shared/motion";
import type { GameRepository, GameSnapshot } from "../storage/repositories/gameRepository";

type Overlay = { kind: "add"; amount: number } | { kind: "subtract" } | { kind: "enter" } | { kind: "evolve" } | { kind: "toy"; toy: Toy } | { kind: "name" };

interface Props {
  repository: GameRepository;
  initial: GameSnapshot;
  audio: AudioEngine;
  cloud: CloudSync;
}

export function App({ repository, initial, audio, cloud }: Props) {
  const listener = useRef<GameListener>(null);
  const game = useGame(repository, initial, listener);
  const cloudState = useCloud(cloud, game);
  const { settings, profile } = game.snapshot;
  const form = creatureById(profile.currentCreatureId);
  const [overlay, setOverlay] = useState<Overlay>();
  const [view, setView] = useState<"home" | "parent" | "encyclopedia" | "stars" | "room">("home");
  const isTablet = useMediaQuery(TABLET);
  const [hint, setHint] = useState(false);
  const close = () => setOverlay(undefined);
  const goHome = () => setView("home");

  const creature = useCreature({
    attribute: form.attribute,
    audio,
    active: view === "home" && !overlay,
    visitsEnabled: settings.socialEventsEnabled,
  });
  useEffect(() => {
    listener.current = creature;
  });
  useEffect(() => audio.configure(settings), [audio, settings]);
  useEffect(() => applyMotionSetting(settings.reducedMotion), [settings.reducedMotion]);
  useButtonSound(audio);
  useBrowserEvents(audio, creature, game.refresh);

  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), 2500);
    return () => clearTimeout(timer);
  }, [hint]);

  if (view === "parent") return (
      <ParentPanel
        game={game}
        audio={audio}
        cloud={cloud}
        cloudState={cloudState}
        onExit={goHome}
      />
    );
  const collected = starsCollected(game.snapshot.transactions);
  const power = powerOf(collected);
  const waiting = waitingToys(collected, game.snapshot.room);

  if (view === "room") {
    return <RoomView game={game} me={form} worn={power.worn} audio={audio} onExit={goHome} />;
  }
  if (view === "stars") {
    return <StarCollection snapshot={game.snapshot} audio={audio} onExit={goHome} />;
  }
  if (view === "encyclopedia") {
    return <Encyclopedia snapshot={game.snapshot} audio={audio} onExit={goHome} />;
  }

  return (
    <main className="home">
      <header className="home-header">
        <h1>星獸樂園</h1>
        <button className="button quiet" onClick={() => setView("encyclopedia")}>
          圖鑑
        </button>
        <LongPressButton
          className="button quiet"
          onLongPress={() => setOverlay({ kind: "enter" })}
          onShortPress={() => setHint(true)}
        >
          家長
        </LongPressButton>
        {hint && (
          <p className="hint" role="status">
            請按久一點
          </p>
        )}
      </header>

      <div className="star-row">
        <StarCounter stars={game.snapshot.stars} />
        {!isTablet && <GiftPill snapshot={game.snapshot} onOpen={() => setView("stars")} />}
      </div>
      <CreatureStage {...creature} attribute={form.attribute} power={power} petName={settings.petName} onRename={() => setOverlay({ kind: "name" })}>
        <RoomBackdrop scenery={settings.roomTheme} />
        <ToyLayer items={game.snapshot.room} />
        <button className="button home-gate" onClick={() => setView("room")}>
          我的家
        </button>
        {waiting.length > 0 && (
          <button
            className="gift-drop"
            aria-label={`打開禮物，有 ${waiting.length} 個`}
            onClick={() => setOverlay({ kind: "toy", toy: waiting[0]! })}
          >
            <GiftBox rank={TOYS.indexOf(waiting[0]!)} state="ready" />
            {waiting.length > 1 && <b>{waiting.length}</b>}
          </button>
        )}
      </CreatureStage>
      <EvolutionProgress
        snapshot={game.snapshot}
        onEvolve={() => {
          creature.beginEvolution();
          setOverlay({ kind: "evolve" });
        }}
      />

      <section className="star-actions" aria-label="星星">
        <button
          className="button primary great-job"
          disabled={game.busy}
          onClick={() => void game.changeStars({ amount: 1, actor: "CHILD" })}
        >
          <span aria-hidden="true">★</span> 我好棒 +1
        </button>
        <div className="parent-actions">
          {[2, 3].map((amount) => (
            <button
              key={amount}
              className="button"
              disabled={game.busy}
              onClick={() => setOverlay({ kind: "add", amount })}
            >
              +{amount}
            </button>
          ))}
          <button
            className="button"
            disabled={game.busy || game.snapshot.stars === 0}
            onClick={() => setOverlay({ kind: "subtract" })}
          >
            減少
          </button>
        </div>
      </section>

      {isTablet && (
        <aside className="home-panels" aria-label="我的星星">
          <StarPanels snapshot={game.snapshot} audio={audio} />
        </aside>
      )}

      {overlay?.kind === "add" && (
        <ParentGate
          title={`請家長幫忙加 ${overlay.amount} 顆星星`}
          confirmLabel={`加 ${overlay.amount} 顆`}
          onCancel={close}
          onPass={() => {
            close();
            void game.changeStars({ amount: overlay.amount, actor: "PARENT" });
          }}
        />
      )}
      {overlay?.kind === "subtract" && (
        <SubtractDialog
          stars={game.snapshot.stars}
          onCancel={close}
          onConfirm={(amount) => {
            close();
            void game.changeStars({ amount, actor: "PARENT" });
          }}
        />
      )}
      {overlay?.kind === "name" && (
        <NameDialog
          current={settings.petName}
          speciesName={form.name}
          audio={audio}
          onCancel={close}
          onSave={(petName) => {
            close();
            void game.updateSettings({ petName });
          }}
        />
      )}
      {overlay?.kind === "toy" && (
        <GiftOpening
          toy={overlay.toy}
          audio={audio}
          onOpen={game.openToy}
          onClose={(opened) => {
            close();
            if (opened) setView("room");
          }}
        />
      )}
      {overlay?.kind === "evolve" && (
        <EvolutionCeremony
          current={form}
          stage={form.stage + 1}
          audio={audio}
          onChoose={game.chooseEvolution}
          onClose={(evolved) => {
            close();
            creature.endEvolution(evolved);
          }}
        />
      )}
      {overlay?.kind === "enter" && (
        <ParentGate
          title="進入家長模式"
          confirmLabel="進入"
          onCancel={close}
          onPass={() => {
            close();
            setView("parent");
          }}
        />
      )}
    </main>
  );
}

function useBrowserEvents(
  audio: AudioEngine,
  { lastTouch, welcome }: CreatureControl,
  refresh: () => Promise<void>,
) {
  // 瀏覽器要等使用者第一次觸碰才允許發聲；那次觸碰若沒有引發其他台詞，就補上招呼
  useEffect(() => {
    const greet = () => {
      audio.unlock();
      setTimeout(welcome, 500);
    };
    const touched = () => {
      audio.unlock();
      lastTouch();
    };
    document.addEventListener("pointerup", greet, { once: true });
    document.addEventListener("pointerdown", touched);
    document.addEventListener("keydown", touched);
    return () => {
      document.removeEventListener("pointerup", greet);
      document.removeEventListener("pointerdown", touched);
      document.removeEventListener("keydown", touched);
    };
  }, [audio, lastTouch, welcome]);

  // 其他分頁可能改過資料，回到畫面時重新讀取
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);
}

/** 一般按鈕統一的按下音效；加星按鈕有自己的音效 */
function useButtonSound(audio: AudioEngine) {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const button = (event.target as Element).closest("button");
      if (button && !button.classList.contains("great-job")) audio.play("button");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [audio]);
}
