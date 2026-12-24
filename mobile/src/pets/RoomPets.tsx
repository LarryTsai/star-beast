import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { newestPets, petById } from "@game/features/pets/pets";
import type { PetRecord } from "@game/shared/types/game";
import { motion, play, useStill, type Motion } from "../motion";
import { Picture } from "../room/WordPicture";
import { PetFigure } from "./PetFigure";
import { PetHearts } from "./PetHearts";
import { ACT_MS, type PetAct, type PetPlay } from "./usePetPlay";

/** 地板上的位置：x 為中心、y 為底部，皆為房間寬高的百分比；精靈站中間，小寵物圍在旁邊，彼此不重疊才點得準 */
const SPOTS = [
  { x: 37, y: 99 },
  { x: 63, y: 99 },
  { x: 13, y: 99 },
  { x: 87, y: 99 },
  { x: 25, y: 86 },
  { x: 75, y: 86 },
];
/** 正在玩的站到最前面，才不會被小星獸擋住 */
const IN_FRONT = 150;

/** 沒人理時輕輕呼吸 */
const BREATHE = motion({ 50: { scaleX: 0.985, scaleY: 1.03 } }, { ms: 2600, times: "infinite" });
/** 賽跑時往房間中間跑再跑回來 */
const race = (side: 1 | -1) =>
  motion(
    { 12: { x: 60 * side, y: -30 }, 25: { x: 140 * side }, 37: { x: 220 * side, y: -30 }, 50: { x: 300 * side }, 62: { x: 220 * side, y: -30 }, 75: { x: 140 * side }, 87: { x: 60 * side, y: -30 } },
    { ms: ACT_MS.race, curve: "linear" },
  );
const RACE = { left: race(1), right: race(-1) };
const ACTS: Record<Exclude<PetAct, "race">, Motion> = {
  pat: motion({ 20: { rotate: -7, scaleX: 1.07, scaleY: 0.92 }, 45: { rotate: 7, scaleX: 1.07, scaleY: 0.92 }, 70: { rotate: -4 } }, { ms: ACT_MS.pat }),
  // 嚼三下，再開心跳一下
  eat: motion({ 10: { scaleY: 0.92 }, 20: {}, 30: { scaleY: 0.92 }, 40: {}, 50: { scaleY: 0.92 }, 62: {}, 80: { y: -46 } }, { ms: ACT_MS.eat }),
  refuse: motion({ 15: { rotate: -8 }, 35: { rotate: 8 }, 55: { rotate: -8 }, 75: { rotate: 6 } }, { ms: ACT_MS.refuse }),
  jump: motion({ 12: { scaleY: 0.86 }, 24: { y: -90 }, 36: {}, 44: { scaleY: 0.86 }, 56: { y: -90 }, 68: {}, 76: { scaleY: 0.86 }, 88: { y: -110 } }, { ms: ACT_MS.jump }),
  spin: motion({ 16: { scaleX: 0.05 }, 33: { scaleX: 1 }, 50: { scaleX: 0.05 }, 66: { scaleX: 1 }, 83: { scaleX: 0.05 } }, { ms: ACT_MS.spin, curve: "linear" }),
};
/** 一口一口變小 */
const BITTEN = motion({ 8: { scale: 1 }, 14: { scale: 0.75 }, 30: { scale: 0.75 }, 34: { scale: 0.45 }, 48: { scale: 0.45 }, 54: { scale: 0, opacity: 0 }, 100: { scale: 0, opacity: 0 } }, { ms: ACT_MS.eat, stay: true });
const PUT_AWAY = motion({ 45: {}, 100: { y: 90, opacity: 0 } }, { ms: ACT_MS.refuse, stay: true });
/** 會飄愛心的動作 */
const LOVED: ReadonlySet<PetAct> = new Set(["pat", "eat"]);

interface Props {
  pets: readonly PetRecord[];
  room: { width: number; height: number };
  playing?: PetPlay;
  onPat(record: PetRecord): void;
}

/** 「我的家」裡，最近孵出來的小寵物在地板上 */
export function RoomPets({ pets, room, playing, onPat }: Props) {
  const size = Math.min(room.width, room.height) * 0.2;
  return (
    <>
      {newestPets(pets, SPOTS.length).map((record, place) => (
        <RoomPet
          key={record.egg}
          record={record}
          spot={SPOTS[place]!}
          size={size}
          room={room}
          playing={playing?.record.egg === record.egg ? playing : undefined}
          onPat={onPat}
        />
      ))}
    </>
  );
}

interface PetProps extends Omit<Props, "pets"> {
  record: PetRecord;
  spot: { x: number; y: number };
  size: number;
}

function RoomPet({ record, spot, size, room, playing, onPat }: PetProps) {
  const still = useStill();
  const act = playing?.act;
  const run = playing?.run ?? 0;
  const moving = act === "race" ? RACE[spot.x < 50 ? "left" : "right"] : act ? ACTS[act] : BREATHE;
  const food = playing?.food;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`摸摸${petById(record.petId)?.name ?? "小寵物"}`}
      style={{
        position: "absolute",
        left: (room.width * spot.x) / 100 - size / 2,
        top: (room.height * spot.y) / 100 - size,
        zIndex: playing ? IN_FRONT : Math.round(spot.y),
      }}
      onPress={() => onPat(record)}
    >
      <Animated.View style={[styles.feet, !still && play(moving, run)]}>
        <PetFigure petId={record.petId} size={size} />
      </Animated.View>
      {food && !(still && act === "eat") && (
        <View pointerEvents="none" style={[styles.food, { left: size * 0.24, bottom: size * 0.06 }]}>
          <Animated.View style={still ? undefined : play(act === "eat" ? BITTEN : PUT_AWAY, run)}>
            <Picture picture={food.id} size={size * 0.52} />
          </Animated.View>
        </View>
      )}
      {act && LOVED.has(act) && <PetHearts size={size} run={run} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  feet: { transformOrigin: "50% 100%" },
  food: { position: "absolute" },
});
