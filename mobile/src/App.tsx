import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useReducedMotion } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { createCloudSync, type CloudSync } from "@game/cloud/cloudSync";
import { useCloud } from "@game/cloud/useCloud";
import type { AudioEngine } from "@game/engine/audio-engine/effects";
import { creatureById } from "@game/features/creature-system/creatures";
import { powerOf } from "@game/features/creature-system/power";
import { waitingToys } from "@game/features/room/toys";
import { useCreature } from "@game/features/creature-system/useCreature";
import { starsCollected } from "@game/features/star-collection/collection";
import { stickerProgress } from "@game/features/stickers/stickers";
import { useGame, type GameListener } from "@game/features/star-system/useGame";
import { createGameRepository, type GameRepository, type GameSnapshot } from "@game/storage/repositories/gameRepository";
import { EncyclopediaScreen } from "./encyclopedia/EncyclopediaScreen";
import { EvolutionCeremony } from "./evolution/EvolutionCeremony";
import { FullDialog, NameDialog, SubtractDialog } from "./home/HomeDialogs";
import { HomeScreen, type HomeRequest } from "./home/HomeScreen";
import { StillContext } from "./motion";
import { ParentScreen } from "./parent/ParentScreen";
import { createNativeAudio } from "./platform/audio";
import { connectToCloud } from "./platform/cloud";
import { watchNetwork } from "./platform/network";
import { note, startDiary } from "./platform/diary";
import { openDb } from "./platform/openDb";
import { ClosetScreen } from "./princess/ClosetScreen";
import { PrincessArrival } from "./princess/PrincessArrival";
import { QuestScreen } from "./princess/QuestScreen";
import { HabitScreen } from "./habits/HabitScreen";
import { useDayPart } from "./habits/useDayPart";
import { GiftOpening } from "./room/GiftOpening";
import { EggHatching } from "./pets/EggHatching";
import { SurpriseOpening } from "./surprise/SurpriseOpening";
import { dayOf } from "@game/features/princesses/quests";
import { memoryOf } from "@game/features/memory/memory";
import { princessProgress } from "@game/features/princesses/princesses";
import { lastSurpriseDay, rememberSurpriseDay } from "./platform/surpriseDay";
import { RoomScreen } from "./room/RoomScreen";
import { festivalMusicOn, seasonOn } from "@game/features/season/seasons";
import { SeasonContext, seasonArtOn } from "./season/seasonArt";
import { TheaterScreen } from "./theater/TheaterScreen";
import { StarPanels } from "./stars/StarPanels";
import { StickerBook } from "./stickers/StickerBook";
import { StickerOpening } from "./stickers/StickerOpening";
import { GrowthContext } from "./creature/growth";
import { Rescue } from "./ui/Rescue";
import { COLORS } from "./ui/theme";
import { AudioProvider, Button, Page, ParentGate, T } from "./ui/ui";

interface Ready {
  repository: GameRepository;
  initial: GameSnapshot;
  cloud: CloudSync;
}

/** 網路太慢時先用這台的資料開始，同步在背景繼續 */
const STARTUP_WAIT_MS = 4000;

let diary: Promise<void> | undefined;
const startDiaryOnce = () => (diary ??= startDiary());

async function prepare(tell: (message: string) => void): Promise<Ready> {
  await startDiaryOnce();
  const repository = createGameRepository(await openDb());
  const cloud = createCloudSync(repository, connectToCloud, await watchNetwork());
  const { linkedUid } = (await repository.readForSync()).state;
  if (linkedUid && cloud.available) tell("正在拿最新的進度…");
  await Promise.race([cloud.start(), new Promise((done) => setTimeout(done, STARTUP_WAIT_MS))]);
  return { repository, cloud, initial: await repository.load() };
}

export function App() {
  const audio = useMemo(createNativeAudio, []);
  const [ready, setReady] = useState<Ready>();
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setFailed(false);
    prepare((text) => current && setMessage(text)).then(
      (result) => current && setReady(result),
      (error: unknown) => {
        console.error(error);
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [attempt]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider style={styles.root}>
        <StatusBar style="light" />
        <AudioProvider value={audio}>
          {ready ? (
            <Rescue onBack={() => undefined}>
              <GameApp {...ready} audio={audio} />
            </Rescue>
          ) : (
            <View style={styles.loading}>
              {failed ? (
                <>
                  <T heading center size={1.3}>
                    星獸樂園打不開
                  </T>
                  <T center>無法讀取這台裝置上的遊戲資料。請確認手機還有空間，再試一次。</T>
                  <Button kind="primary" onPress={() => setAttempt((n) => n + 1)}>
                    再試一次
                  </Button>
                </>
              ) : (
                <T live center>
                  {message}
                </T>
              )}
            </View>
          )}
        </AudioProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** 先讓小星獸打完招呼，小驚喜才出現 */
const SURPRISE_DELAY_MS = 2500;
/** 說完昨天的事再打開小驚喜 */
const MEMORY_MS = 3800;

type Screen = "home" | "parent" | "encyclopedia" | "stars" | "room" | "theater" | "stickers" | "closet" | "quest" | "habits";

function GameApp({ repository, initial, audio, cloud }: Ready & { audio: AudioEngine }) {
  const listener = useRef<GameListener>(null);
  const game = useGame(repository, initial, listener);
  const cloudState = useCloud(cloud, game);
  const { snapshot } = game;
  const { settings, profile } = snapshot;
  const form = creatureById(profile.currentCreatureId);
  const [overlay, setOverlay] = useState<HomeRequest>();
  const [view, setView] = useState<Screen>("home");
  const [latestSticker, setLatestSticker] = useState<string>();
  const close = () => setOverlay(undefined);
  const [goHome] = useState(() => () => setView("home"));
  const still = useReducedMotion() || settings.reducedMotion;
  const { grade, growth } = powerOf(starsCollected(snapshot.transactions));
  const growing = useMemo(() => ({ grade, growth }), [grade, growth]);

  const dressUp = settings.seasonsEnabled && (view === "home" || view === "room");
  const season = dressUp ? seasonArtOn(new Date()) : undefined;

  // 節日期間沒有指定音樂的畫面改播節日音樂。子元件的 useEffect 比這裡先執行，
  // 所以用 useLayoutEffect 搶先要求，才不會蓋過進化等畫面自己的音樂
  const festival = settings.seasonsEnabled ? festivalMusicOn(new Date()) : undefined;
  useLayoutEffect(() => (festival ? audio.music(festival) : undefined), [audio, festival]);

  const dayPart = useDayPart(settings.dayClock);
  const creature = useCreature({
    attribute: form.attribute,
    audio,
    active: view === "home" && !overlay,
    visitsEnabled: settings.socialEventsEnabled,
    // 有節日客人的圖才會來；看的是今天，不受目前在哪個畫面影響
    season: settings.seasonsEnabled && seasonArtOn(new Date())?.guest ? seasonOn(new Date()) : undefined,
    dayPart,
  });
  const { lastTouch, welcome } = creature;
  useEffect(() => {
    listener.current = creature;
  });
  const doing = overlay ? `${view}／${overlay.kind}` : view;
  useEffect(() => note(`畫面 ${doing}`), [doing]);
  useEffect(() => audio.configure(settings), [audio, settings]);
  const { catchUpEvolution } = game;
  // 只在開啟時檢查一次
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void catchUpEvolution(), []);

  // 每天第一次在首頁時送上小驚喜；睡前和晚上不打擾，等打招呼說完再出現
  // 先說一件昨天的事，說完再打開小驚喜
  const today = dayOf(new Date());
  const knocking = princessProgress(starsCollected(snapshot.transactions), snapshot.princesses, new Date()).knocking !== undefined;
  const surpriseChecked = useRef<string>(undefined);
  const latest = useRef({ snapshot, talk: creature.talk });
  latest.current = { snapshot, talk: creature.talk };
  useEffect(() => {
    // 公主在敲門時先讓她進來，小驚喜等門開完再送
    if (view !== "home" || overlay || knocking || dayPart === "night" || dayPart === "bedtime") return;
    if (surpriseChecked.current === today) return;
    let left = false;
    const timer = setTimeout(async () => {
      const seen = await lastSurpriseDay();
      if (left) return;
      surpriseChecked.current = today;
      if (seen === today) return;
      rememberSurpriseDay(today);
      const memory = memoryOf(latest.current.snapshot, new Date());
      if (memory) latest.current.talk(memory);
      setTimeout(() => setSurpriseDue(true), memory ? MEMORY_MS : 0);
    }, SURPRISE_DELAY_MS);
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [view, overlay, knocking, dayPart, today]);
  // 孩子剛好去了別的畫面，回到首頁再送
  const [surpriseDue, setSurpriseDue] = useState(false);
  useEffect(() => {
    if (!surpriseDue || view !== "home" || overlay) return;
    setSurpriseDue(false);
    setOverlay({ kind: "surprise" });
  }, [surpriseDue, view, overlay]);
  useEffect(() => {
    const timer = setTimeout(welcome, 800);
    return () => clearTimeout(timer);
  }, [welcome]);

  function openBook(picture?: string) {
    setLatestSticker(picture);
    setView("stickers");
  }

  function screen() {
    switch (view) {
      case "parent":
        return (
          <ParentScreen
            game={game}
            cloud={cloud}
            cloudState={cloudState}
            onExit={goHome}
            onTheater={() => setView("theater")}
          />
        );
      case "theater":
        return <TheaterScreen onExit={() => setView("parent")} />;
      case "room":
        return (
          <RoomScreen
            game={game}
            me={form}
            worn={powerOf(starsCollected(snapshot.transactions)).worn}
            onExit={goHome}
            onCloset={() => setView("closet")}
          />
        );
      case "closet":
        return <ClosetScreen game={game} onExit={goHome} onQuest={() => setView("quest")} />;
      case "habits":
        return <HabitScreen game={game} dayPart={dayPart} onExit={goHome} onDone={goHome} />;
      case "quest":
        return <QuestScreen game={game} onExit={goHome} onCloset={() => setView("closet")} />;
      case "stars":
        return (
          <Page title="我的星星" onExit={goHome} maxWidth={640}>
            <StarPanels
              snapshot={snapshot}
              onOpenToy={(toy) => setOverlay({ kind: "toy", toy })}
              onOpenSticker={() => setOverlay({ kind: "sticker" })}
              onStickerBook={() => openBook()}
            />
          </Page>
        );
      case "stickers":
        return <StickerBook stickers={snapshot.stickers} latest={latestSticker} onExit={goHome} />;
      case "encyclopedia":
        return <EncyclopediaScreen snapshot={snapshot} onExit={goHome} />;
      default:
        return (
          <HomeScreen
            game={game}
            creature={creature}
            dayPart={dayPart}
            onOpen={setOverlay}
            onGo={setView}
            onStickerBook={() => openBook()}
          />
        );
    }
  }

  return (
    <StillContext.Provider value={still}>
      <GrowthContext.Provider value={growing}>
      <View style={styles.root} onTouchStart={lastTouch}>
        <SeasonContext.Provider value={season}>
          <Rescue key={view} onBack={goHome}>
            {screen()}
          </Rescue>
        </SeasonContext.Provider>
      </View>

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
          stars={snapshot.stars}
          onCancel={close}
          onConfirm={(amount) => {
            close();
            void game.changeStars({ amount, actor: "PARENT" });
          }}
        />
      )}
      {overlay?.kind === "full" && (
        <FullDialog
          limit={settings.childDailyStarLimit}
          onCancel={close}
          onAdd={() => {
            close();
            void game.changeStars({ amount: 1, actor: "PARENT" });
          }}
          onRaise={(childDailyStarLimit) => {
            close();
            void game.updateSettings({ childDailyStarLimit });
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
      {overlay?.kind === "name" && (
        <NameDialog
          current={settings.petName}
          speciesName={form.name}
          onCancel={close}
          onSave={(petName) => {
            close();
            void game.updateSettings({ petName });
          }}
        />
      )}
      {overlay?.kind === "toy" && (
        <GiftOpening
          key={overlay.toy.id}
          toy={overlay.toy}
          next={waitingToys(starsCollected(snapshot.transactions), snapshot.room).find(
            (toy) => toy.id !== overlay.toy.id,
          )}
          onNext={(toy) => setOverlay({ kind: "toy", toy })}
          onOpen={game.openToy}
          onClose={(opened) => {
            close();
            if (opened) setView("room");
          }}
        />
      )}
      {overlay?.kind === "princess" && (
        <PrincessArrival
          princess={overlay.princess}
          onWelcome={game.welcomePrincess}
          onClose={close}
          onCloset={() => {
            close();
            setView("closet");
          }}
        />
      )}
      {overlay?.kind === "sticker" && (
        <StickerOpening
          stickers={snapshot.stickers}
          waiting={stickerProgress(starsCollected(snapshot.transactions), snapshot.stickers).waiting}
          onOpen={game.openSticker}
          onClose={(picture) => {
            close();
            if (picture) openBook(picture);
          }}
        />
      )}
      {overlay?.kind === "surprise" && <SurpriseOpening onClose={close} />}
      {overlay?.kind === "egg" && (
        <EggHatching
          onHatch={game.hatchEgg}
          onClose={(hatched) => {
            close();
            if (hatched) creature.join("celebrate");
          }}
        />
      )}
      {overlay?.kind === "evolve" && (
        <EvolutionCeremony
          current={form}
          stage={form.stage + 1}
          onChoose={game.chooseEvolution}
          onClose={(evolved) => {
            close();
            creature.endEvolution(evolved);
          }}
        />
      )}
      </GrowthContext.Provider>
    </StillContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.night },
  loading: { flex: 1, justifyContent: "center", gap: 16, padding: 28 },
});
