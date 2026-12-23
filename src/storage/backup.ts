import { CREATURES } from "../features/creature-system/creatures";
import { DRESSES, PRINCESSES } from "../features/princesses/princesses";
import { TOYS } from "../features/room/toys";
import {
  AWAKE_AT_LEAST,
  CHILD_ID,
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  NUMBER_HIGHEST,
  NUMBER_LOWEST,
  NUMBER_SPAN,
  PET_NAME_MAX,
  STARTER_CREATURE_ID,
} from "../shared/constants/defaults";
import { HABITS, HABIT_LIMIT } from "../features/habits/habits";
import { PETS } from "../features/pets/pets";
import type {
  DayClock,
  EvolutionRecord,
  GameProfile,
  GameSettings,
  Gift,
  NumberRange,
  PrincessRecord,
  RoomItem,
  StarTransaction,
  Sticker,
  UnlockedCreature,
  QuestDay,
  PetRecord,
} from "../shared/types/game";

/** 一份完整的遊戲資料；備份、還原與重設都以此為單位 */
export interface GameData {
  profile: GameProfile;
  settings: GameSettings;
  transactions: StarTransaction[];
  evolutions: EvolutionRecord[];
  unlocked: UnlockedCreature[];
  room: RoomItem[];
  stickers: Sticker[];
  princesses: PrincessRecord[];
  questDays: QuestDay[];
  pets: PetRecord[];
}

export const newGameData = (now: Date): GameData => ({
  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,
  transactions: [],
  evolutions: [],
  unlocked: [{ creatureId: STARTER_CREATURE_ID, unlockedAt: now.toISOString() }],
  room: [],
  stickers: [],
  princesses: [],
  questDays: [],
  pets: [],
});

/** 舊版存下的設定沒有後來新增的欄位，補上預設值 */
export const withDefaults = (settings: Partial<GameSettings>): GameSettings => ({
  ...DEFAULT_SETTINGS,
  ...settings,
});

const APP = "star-beast";
const FORMAT_VERSION = 1;

export function toBackup(source: GameData, now: Date): string {
  const { profile, settings, transactions, evolutions, unlocked, room, stickers, princesses, questDays, pets } = source;
  const data: GameData = {
    profile,
    settings,
    transactions,
    evolutions,
    unlocked,
    room,
    stickers,
    princesses,
    questDays,
    pets,
  };
  return JSON.stringify(
    { app: APP, formatVersion: FORMAT_VERSION, exportedAt: now.toISOString(), data },
    null,
    2,
  );
}

export class BackupError extends Error {}

/** 匯入會取代現有資料，所以逐欄檢查，任何不合理都整份拒絕 */
export function parseBackup(text: string): GameData {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    throw new BackupError("這不是星獸樂園的備份檔。");
  }
  const root = asObject(file);
  if (root.app !== APP) throw new BackupError("這不是星獸樂園的備份檔。");
  if (root.formatVersion !== FORMAT_VERSION) {
    throw new BackupError("這份備份來自不同版本，請先更新遊戲再匯入。");
  }
  return readGameData(root.data);
}

/** 備份檔與雲端共用同一套檢查 */
export function readGameData(value: unknown): GameData {
  const data = asObject(value);
  const transactions = asArray(data.transactions).map(readTransaction);
  const evolutions = asArray(data.evolutions).map(readEvolution);
  const unlocked = asArray(data.unlocked).map(readUnlocked);
  // 加入房間、貼紙、公主之前的備份沒有這些欄位
  const room = asArray(data.room ?? []).map(readRoomItem);
  const stickers = asArray(data.stickers ?? []).map(readSticker);
  const princesses = asArray(data.princesses ?? []).map(readPrincess);
  const questDays = asArray(data.questDays ?? []).map(readQuestDay);
  const pets = asArray(data.pets ?? []).map(readPet);
  const profile = readProfile(data.profile);

  check(unique(transactions.map((t) => t.id)));
  check(unique(evolutions.map((e) => e.stage)));
  check(unique(unlocked.map((u) => u.creatureId)));
  check(unique(room.map((r) => r.toyId)));
  check(unique(stickers.map((s) => s.picture)));
  check(unique(princesses.map((p) => p.princessId)));
  check(unique(questDays.map((q) => q.day)));
  check(unique(pets.map((p) => p.egg)));
  check(transactions.reduce((sum, t) => sum + t.amount, 0) === profile.stars);
  check(unlocked.some((u) => u.creatureId === profile.currentCreatureId));
  const settings = readSettings(data.settings);
  return { profile, settings, transactions, evolutions, unlocked, room, stickers, princesses, questDays, pets };
}

function check(condition: boolean): asserts condition {
  if (!condition) throw new BackupError("備份檔內容不完整或已損壞，沒有匯入任何資料。");
}

const unique = (values: unknown[]) => new Set(values).size === values.length;

function asObject(value: unknown): Record<string, unknown> {
  check(typeof value === "object" && value !== null && !Array.isArray(value));
  return value as Record<string, unknown>;
}
function asArray(value: unknown): unknown[] {
  check(Array.isArray(value));
  return value;
}
function asText(value: unknown): string {
  check(typeof value === "string" && value.length > 0 && value.length <= 200);
  return value;
}
function asDate(value: unknown): string {
  const text = asText(value);
  check(!Number.isNaN(Date.parse(text)));
  return text;
}
function asInteger(value: unknown, min: number, max: number): number {
  check(typeof value === "number" && Number.isInteger(value) && value >= min && value <= max);
  return value;
}
function asOneOf<T extends string>(value: unknown, options: readonly T[]): T {
  check(options.includes(value as T));
  return value as T;
}
const asCreatureId = (value: unknown) => asOneOf(value, CREATURES.map((c) => c.id));

function readProfile(value: unknown): GameProfile {
  const o = asObject(value);
  const currentCreatureId = asCreatureId(o.currentCreatureId);
  const evolutionStage = CREATURES.find((c) => c.id === currentCreatureId)!.stage;
  check(o.evolutionStage === evolutionStage);
  return {
    childId: CHILD_ID,
    stars: asInteger(o.stars, 0, Number.MAX_SAFE_INTEGER),
    currentCreatureId,
    evolutionStage,
  };
}

function readTransaction(value: unknown): StarTransaction {
  const o = asObject(value);
  return {
    id: asText(o.id),
    requestedAmount: asInteger(o.requestedAmount, -3, 3),
    amount: asInteger(o.amount, -3, 3),
    type: asOneOf(o.type, ["ADD", "SUBTRACT", "UNDO"]),
    actor: asOneOf(o.actor, ["CHILD", "PARENT"]),
    createdAt: asDate(o.createdAt),
    ...(o.reason === undefined ? {} : { reason: asText(o.reason) }),
    ...(o.reversesTransactionId === undefined
      ? {}
      : { reversesTransactionId: asText(o.reversesTransactionId) }),
  };
}

function readEvolution(value: unknown): EvolutionRecord {
  const o = asObject(value);
  const record = { stage: asInteger(o.stage, 1, 10), reachedAt: asDate(o.reachedAt) };
  if (o.chosenAt === undefined && o.chosenCreatureId === undefined) return record;
  return {
    ...record,
    chosenAt: asDate(o.chosenAt),
    chosenCreatureId: asCreatureId(o.chosenCreatureId),
  };
}

function readUnlocked(value: unknown): UnlockedCreature {
  const o = asObject(value);
  return { creatureId: asCreatureId(o.creatureId), unlockedAt: asDate(o.unlockedAt) };
}

function readRoomItem(value: unknown): RoomItem {
  const o = asObject(value);
  return {
    toyId: asOneOf(o.toyId, TOYS.map((t) => t.id)),
    x: asPercent(o.x),
    y: asPercent(o.y),
    openedAt: asDate(o.openedAt),
  };
}

/** 單字以後可能改名或移除，所以不檢查是否還在清單裡 */
function readSticker(value: unknown): Sticker {
  const o = asObject(value);
  return { picture: asText(o.picture), openedAt: asDate(o.openedAt) };
}

function readPrincess(value: unknown): PrincessRecord {
  const o = asObject(value);
  return {
    princessId: asOneOf(o.princessId, PRINCESSES.map((p) => p.id)),
    dressId: asOneOf(o.dressId, DRESSES.map((d) => d.id)),
    arrivedAt: asDate(o.arrivedAt),
    pickedAt: asDate(o.pickedAt),
  };
}

function readQuestDay(value: unknown): QuestDay {
  const o = asObject(value);
  return { day: asDate(o.day), princessId: asOneOf(o.princessId, PRINCESSES.map((p) => p.id)) };
}

function readPet(value: unknown): PetRecord {
  const o = asObject(value);
  return {
    egg: asInteger(o.egg, 1, 10_000),
    petId: asOneOf(o.petId, PETS.map((p) => p.id)),
    hatchedAt: asDate(o.hatchedAt),
  };
}

function asPercent(value: unknown): number {
  check(typeof value === "number" && value >= 0 && value <= 100);
  return value;
}

function readGifts(value: unknown): Gift[] {
  const gifts = asArray(value).map((item) => {
    const o = asObject(item);
    return {
      id: asText(o.id),
      name: asText(o.name),
      stars: asInteger(o.stars, 1, 100_000),
      ...(o.givenAt === undefined ? {} : { givenAt: asDate(o.givenAt) }),
    };
  });
  check(unique(gifts.map((g) => g.id)));
  return gifts;
}

function readPetName(value: unknown): string {
  check(typeof value === "string" && value.length <= PET_NAME_MAX);
  return value;
}

function readNumberRange(value: unknown): NumberRange {
  const o = asObject(value);
  const from = asInteger(o.from, NUMBER_LOWEST, NUMBER_HIGHEST - NUMBER_SPAN);
  return { from, to: asInteger(o.to, from + NUMBER_SPAN, NUMBER_HIGHEST) };
}

function readHabits(value: unknown): string[] {
  check(Array.isArray(value) && value.every((id) => typeof id === "string"));
  const known = new Set(HABITS.map((habit) => habit.id));
  return [...new Set(value as string[])].filter((id) => known.has(id)).slice(0, HABIT_LIMIT);
}

/** 起床比睡覺晚這種設定不會出現在正常的備份裡 */
function readDayClock(value: unknown): DayClock {
  const o = asObject(value);
  const wake = asInteger(o.wake, 0, 24 * 60 - 1);
  const sleep = asInteger(o.sleep, 0, 24 * 60 - 1);
  check(sleep - wake >= AWAKE_AT_LEAST);
  return { wake, sleep };
}

function readSettings(value: unknown): GameSettings {
  const o: Record<string, unknown> = { ...withDefaults(asObject(value)) };
  const flag = (name: keyof GameSettings) => {
    check(typeof o[name] === "boolean");
    return o[name];
  };
  const volume = (name: keyof GameSettings) => {
    const level = o[name];
    check(typeof level === "number" && level >= 0 && level <= 1);
    return level;
  };
  const thresholds = asObject(o.evolutionThresholds);
  return {
    childDailyStarLimit: asInteger(o.childDailyStarLimit, 0, 1000),
    evolutionThresholds: Object.fromEntries(
      Object.entries(thresholds).map(([stage, stars]) => [
        asInteger(Number(stage), 1, 10),
        asInteger(stars, 1, 100_000),
      ]),
    ),
    soundEnabled: flag("soundEnabled"),
    soundVolume: volume("soundVolume"),
    voiceEnabled: flag("voiceEnabled"),
    voiceVolume: volume("voiceVolume"),
    musicEnabled: flag("musicEnabled"),
    musicVolume: volume("musicVolume"),
    socialEventsEnabled: flag("socialEventsEnabled"),
    seasonsEnabled: flag("seasonsEnabled"),
    reducedMotion: flag("reducedMotion"),
    gifts: readGifts(o.gifts),
    roomTheme: asOneOf(o.roomTheme, ["bedroom", "garden", "space"]),
    petName: readPetName(o.petName),
    numberRange: readNumberRange(o.numberRange),
    habits: readHabits(o.habits),
    dayClock: readDayClock(o.dayClock),
  };
}
