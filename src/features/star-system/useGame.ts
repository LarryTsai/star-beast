import { useCallback, useRef, useState, type RefObject } from "react";
import type { GameSettings } from "../../shared/types/game";
import type { GameRepository, GameSnapshot } from "../../storage/repositories/gameRepository";
import type { GameData } from "../../storage/backup";
import { powerOf } from "../creature-system/power";
import { chosenHabits, habitOfReason, habitsDoneOn, readyForBed, type Habit } from "../habits/habits";
import { eggState, type Pet } from "../pets/pets";
import { TOYS } from "../room/toys";
import { starsCollected } from "../star-collection/collection";
import { stickersEarned } from "../stickers/stickers";
import { nextMilestone, type StarOutcome, type StarRequest } from "./starRules";

export interface Game {
  snapshot: GameSnapshot;
  busy: boolean;
  changeStars(request: StarRequest): Promise<void>;
  undoLatest(): Promise<void>;
  updateSettings(patch: Partial<GameSettings>): Promise<void>;
  /** 回傳是否已存好 */
  chooseEvolution(creatureId: string): Promise<boolean>;
  resetEvolution(): Promise<void>;
  /** 開 App 時檢查：開放新階段前就存夠星星的，直接可以進化 */
  catchUpEvolution(): Promise<void>;
  /** 回傳是否已存好 */
  openToy(toyId: string): Promise<boolean>;
  moveToy(toyId: string, x: number, y: number): Promise<void>;
  /** 回傳是否已存好 */
  openSticker(picture: string): Promise<boolean>;
  /** 回傳是否已存好 */
  welcomePrincess(princessId: string): Promise<boolean>;
  /** 回傳是否已存好 */
  dressPrincess(princessId: string, dressId: string): Promise<boolean>;
  /** 回傳是否已存好 */
  finishQuest(princessId: string): Promise<boolean>;
  /** 回傳孵出的小寵物；還不能孵或失敗時為 undefined */
  hatchEgg(): Promise<Pet | undefined>;
  /** 匯入或重設；回傳是否成功 */
  replaceAll(data: GameData): Promise<boolean>;
  /** 資料在別處更新後，重新讀取 */
  refresh(): Promise<void>;
}

export interface StarNews {
  outcome: StarOutcome;
  /** 距離下一次進化還差幾顆；沒有下一階段時為 undefined */
  starsToEvolve?: number;
  /** 這次加星讓累計數達到某個禮物 */
  giftReached: boolean;
  /** 這次加星多了可以打開的玩具或貼紙 */
  toyReached: boolean;
  /** 這次加星讓精靈得到裝備或升級 */
  powerUp?: "gear" | "level";
  /** 家長從好習慣卡加的星星 */
  habit?: Habit;
  /** 這張卡做完後，睡前的卡全部完成了 */
  readyForBed?: boolean;
  /** 星星蛋今天長大了；長滿時是 "ready" */
  egg?: "grew" | "ready";
}

export interface GameListener {
  onStarNews(news: StarNews): void;
  onSaveFailed(): void;
}

export function useGame(
  repository: GameRepository,
  initial: GameSnapshot,
  listener: RefObject<GameListener | null>,
): Game {
  const [snapshot, setSnapshot] = useState(initial);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  const refresh = useCallback(async () => setSnapshot(await repository.load()), [repository]);

  /** 處理期間鎖住按鈕，避免連點造成重複交易 */
  async function exclusively(work: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await work();
      await refresh();
    } catch (error) {
      console.error(error);
      listener.current?.onSaveFailed();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  /** 回傳有沒有存好；正在忙或失敗時為 false */
  async function saving(work: () => Promise<boolean>): Promise<boolean> {
    let saved = false;
    await exclusively(async () => {
      saved = await work();
    });
    return saved;
  }

  function tell(outcome: StarOutcome) {
    const next = outcome.ok && !outcome.evolution ? nextMilestone(snapshot) : undefined;
    const { transactions, settings } = snapshot;
    const before = starsCollected(transactions);
    const after = outcome.ok ? starsCollected([...transactions, outcome.transaction]) : before;
    const was = powerOf(before);
    const is = powerOf(after);
    const powerUp =
      is.worn.length > was.worn.length ? "gear" : is.level > was.level ? "level" : undefined;
    const habit = outcome.ok ? habitOfReason(outcome.transaction.reason) : undefined;
    const bed =
      outcome.ok &&
      habit?.time === "evening" &&
      readyForBed(
        chosenHabits(settings.habits),
        habitsDoneOn([...transactions, outcome.transaction], new Date(outcome.transaction.createdAt)),
      );
    const eggBefore = eggState(transactions, snapshot.pets, new Date());
    const eggAfter = outcome.ok
      ? eggState([...transactions, outcome.transaction], snapshot.pets, new Date(outcome.transaction.createdAt))
      : eggBefore;
    const egg = eggAfter.grown > eggBefore.grown ? (eggAfter.ready ? "ready" : "grew") : undefined;
    listener.current?.onStarNews({
      outcome,
      giftReached: settings.gifts.some((g) => !g.givenAt && g.stars > before && g.stars <= after),
      toyReached:
        TOYS.some((t) => t.stars > before && t.stars <= after) ||
        stickersEarned(after) > stickersEarned(before),
      ...(powerUp ? { powerUp } : {}),
      ...(habit ? { habit, readyForBed: bed } : {}),
      ...(egg ? { egg } : {}),
      ...(next && outcome.ok ? { starsToEvolve: next.threshold - outcome.stars } : {}),
    });
  }

  return {
    snapshot,
    busy,
    refresh,
    changeStars: (request) =>
      exclusively(async () => tell(await repository.changeStars(request))),
    undoLatest: () => exclusively(async () => tell(await repository.undoLatest())),
    updateSettings: (patch) => exclusively(() => repository.updateSettings(patch)),
    chooseEvolution: (creatureId) => saving(() => repository.chooseEvolution(creatureId)),
    openToy: (toyId) => saving(() => repository.openToy(toyId)),
    moveToy: (toyId, x, y) => exclusively(() => repository.moveToy(toyId, x, y)),
    openSticker: (picture) => saving(() => repository.openSticker(picture)),
    welcomePrincess: (princessId) => saving(() => repository.welcomePrincess(princessId)),
    dressPrincess: (princessId, dressId) => saving(() => repository.dressPrincess(princessId, dressId)),
    finishQuest: (princessId) => saving(() => repository.finishQuest(princessId)),
    hatchEgg: async () => {
      let pet: Pet | undefined;
      await saving(async () => {
        pet = await repository.hatchEgg();
        return pet !== undefined;
      });
      return pet;
    },
    replaceAll: (data) =>
      saving(async () => {
        await repository.replaceAll(data);
        return true;
      }),
    catchUpEvolution: () =>
      exclusively(async () => {
        await repository.catchUpEvolution();
      }),
    resetEvolution: () =>
      exclusively(async () => {
        await repository.resetEvolution();
      }),
  };
}
