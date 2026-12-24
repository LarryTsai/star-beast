import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View, type GestureResponderEvent } from "react-native";
import Animated, { css } from "react-native-reanimated";
import type { TouchPart } from "@game/features/creature-system/actions";
import type { Power } from "@game/features/creature-system/power";
import type { CreatureControl } from "@game/features/creature-system/useCreature";
import type { Line } from "@game/engine/dialogue-engine/lines";
import type { CreatureAttribute, PrincessRecord } from "@game/shared/types/game";
import { Creature } from "../creature/Creature";
import { sizeOfStage } from "../creature/creatureArt";
import { CANVAS } from "../creature/Part";
import { useStroll } from "../creature/useStroll";
import { useStill } from "../motion";
import { PrincessFigure } from "../princess/PrincessFigure";
import { usePrincess } from "../princess/usePrincess";
import { COLORS, useLayout } from "../ui/theme";
import { T, useAudio } from "../ui/ui";
import { VisitScene } from "./VisitScene";

const HOLD_MS = 600;
const SAID_MS = 3500;
/** 舞台兩邊下角按鈕的寬度：左邊是禮物和星星蛋，右邊是咒語和叫客人 */
const CORNER = { phone: 88, tablet: 110, short: 64 };
/** 精靈真正擋住後面的範圍；觸控區比身體大，邊緣要留給站在後面的公主 */
const CORE = { left: 66, right: 174 };
/** 站得越前面，畫在越上層 */
const depthOf = (y: number) => Math.round(1000 + y);
/** 比任何走動的深度都前面 */
const IN_FRONT = 1000;

type Props = Pick<CreatureControl, "behavior" | "speech" | "visit" | "touch" | "stroll" | "join"> & {
  attribute?: CreatureAttribute;
  /** 第幾次進化的樣子 */
  stage: number;
  power: Power;
  /** 還沒取名時為空字串 */
  petName: string;
  onRename(): void;
  /** 跟在身邊的公主，最多兩位 */
  princesses: readonly PrincessRecord[];
  /** 房間背景與玩具 */
  backdrop: ReactNode;
  /** 疊在精靈上面的按鈕 */
  children: ReactNode;
};

type Zone = [TouchPart, x: number, y: number, width: number, height: number];
/** 觸控區比可見部位大，方便幼兒點擊；前面的優先 */
const ZONES: Zone[] = [
  ["tail", 176, 104, 64, 76],
  ["feet", 54, 180, 132, 40],
  ["head", 38, 16, 164, 112],
  ["body", 38, 126, 164, 60],
];
/** 第三階段頭比較小、身體比較長，尾巴也比較靠近身體 */
const TALL_ZONES: Zone[] = [
  ["tail", 166, 122, 74, 74],
  ["feet", 54, 184, 132, 36],
  ["head", 38, 8, 164, 88],
  ["body", 38, 96, 164, 88],
];

const HEART = css.keyframes({
  "0%": { opacity: 1, transform: [{ translateY: 0 }, { scale: 0.4 }] },
  "100%": { opacity: 0, transform: [{ translateY: -60 }, { scale: 1.2 }] },
});

export function Stage({
  attribute,
  stage,
  power,
  petName,
  onRename,
  backdrop,
  children,
  behavior,
  speech,
  visit,
  touch,
  stroll,
  join,
  princesses,
}: Props) {
  const audio = useAudio();
  const still = useStill();
  const { tablet, shortLandscape, rem } = useLayout();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pressed = useRef<TouchPart>(undefined);
  /** 每次觸碰都在手指位置冒出愛心，即使精靈正忙也有立即回饋 */
  const [heart, setHeart] = useState({ id: 0, x: 0, y: 0 });
  useEffect(() => () => clearTimeout(hold.current), []);

  // 上方留給名字、我的家與對話泡泡
  const top = shortLandscape ? 46 : rem * 5;
  const room = { width: size.width - 24, height: size.height - top - 10 };
  const fit = (max: number, ratio: number) => Math.max(0, Math.min(max, room.width, room.height * ratio));
  const ratio = CANVAS.width / CANVAS.height;
  // 手機橫放時舞台很矮，第三階段個子高，縮小一點才放得下
  const alone = fit(tablet ? 400 : 240, ratio) * (shortLandscape && stage >= 3 ? 0.88 : 1);
  const together = fit(tablet ? 640 : 380, ratio * 2);

  // 身體只佔畫布中間一半多，耳朵和尾巴可以稍微出界；兩邊下角留給禮物、星星蛋和咒語，不走過去擋住
  const corner = shortLandscape ? CORNER.short : tablet ? CORNER.tablet : CORNER.phone;
  const inside = (body: number) => Math.max(0, Math.min((size.width - body) / 2, size.width / 2 - corner - body * 0.15));
  const area = { reach: inside(alone * 0.62), rise: Math.max(0, room.height * 0.13) };
  const walk = useStroll(behavior, area);

  // 公主比精靈小一點；有朋友來玩時先讓出舞台
  const herWidth = alone * 0.78;
  // 手機舞台窄，公主站在小星獸後面會被翅膀整個遮住，所以站前面，只在右邊走；
  // 左下角有禮物和星星蛋兩層，右下角只有咒語，可以稍微靠近
  const herInFront = !tablet;
  const herArea = herInFront
    ? { ...area, reach: Math.max(0, size.width / 2 - corner * 0.5 - herWidth * 0.08), lane: { side: 1, aside: 0.6 } as const }
    : { ...area, reach: inside(herWidth * 0.5) };
  // hook 的數量要固定，所以兩位分開呼叫
  const first = visit ? undefined : princesses[0];
  const second = visit ? undefined : princesses[1];
  const herFirst = usePrincess(first, herArea, 0);
  const herSecond = usePrincess(second, herArea, 1);
  const ladies = [
    first && { record: first, her: herFirst },
    second && { record: second, her: herSecond },
  ].filter((lady) => lady !== undefined);
  const [said, setSaid] = useState<Line>();
  /** 剛說話的是第幾位公主，對話泡泡往她那邊靠 */
  const [speaker, setSpeaker] = useState(0);
  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(undefined), SAID_MS);
    return () => clearTimeout(timer);
  }, [said]);

  /** 點到哪一位公主；站在前面的優先，她站在精靈後面時，重疊的地方算精靈 */
  function touchedPrincess(x: number, y: number, creatureTouched: boolean) {
    const touched = ladies.filter(({ her }) => {
      const spot = her.walk.now();
      if (creatureTouched && !herInFront && spot.y < walk.now().y) return false;
      const width = herWidth * spot.scale;
      const height = width / ratio;
      const bottom = size.height - 10 + spot.y;
      return Math.abs(x - size.width / 2 - spot.x) < width * 0.24 && y > bottom - height && y < bottom + 8;
    });
    return touched.sort((a, b) => b.her.walk.now().y - a.her.walk.now().y)[0];
  }

  function release() {
    clearTimeout(hold.current);
    pressed.current = undefined;
  }

  function press({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) {
    setHeart(({ id }) => ({ id: id + 1, x: locationX, y: locationY }));
    const here = walk.now();
    // 畫面上的精靈會隨階段和等級放大，觸控區跟著一起放大
    const width = alone * here.scale * sizeOfStage(stage) * (power.worn.length > 0 ? power.growth : 1);
    const height = width / ratio;
    const floor = size.height - 10;
    const x = ((locationX - (size.width - width) / 2 - here.x) / width) * CANVAS.width;
    const y = ((locationY - (floor + here.y - height)) / height) * CANVAS.height;
    const zone = (stage >= 3 ? TALL_ZONES : ZONES).find(([, zx, zy, w, h]) => x >= zx && x <= zx + w && y >= zy && y <= zy + h);
    // 訪客在場時不分部位，整個畫面都能摸
    const part = visit ? "body" : zone?.[0];
    const lady = touchedPrincess(locationX, locationY, part !== undefined && x >= CORE.left && x <= CORE.right);
    if (lady) {
      const { line, join: together } = lady.her.talk();
      setSaid(line);
      setSpeaker(ladies.indexOf(lady));
      audio.play("tap");
      audio.speak(line, true);
      if (together) join(together);
      return;
    }
    if (!part) {
      // 點草地，精靈就走過去
      walk.aim(locationX - size.width / 2, locationY - floor);
      stroll();
      return;
    }
    pressed.current = part;
    clearTimeout(hold.current);
    hold.current = setTimeout(() => {
      release();
      touch("hold");
    }, HOLD_MS);
  }

  function lift() {
    const part = pressed.current;
    release();
    if (part) touch(part);
  }

  return (
    <View
      style={styles.stage}
      accessibilityLabel="精靈"
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
    >
      {backdrop}
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="box-only"
        accessible
        accessibilityRole="button"
        accessibilityLabel="摸摸精靈"
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => touch("body")}
        onStartShouldSetResponder={() => true}
        onResponderGrant={press}
        onResponderRelease={lift}
        onResponderTerminate={release}
      >
        <View style={styles.floor}>
          {alone > 0 &&
            ladies.map(({ record, her }) => (
              <Animated.View
                key={record.princessId}
                style={[styles.princess, { width: herWidth, marginLeft: -herWidth / 2, zIndex: depthOf(her.walk.y) + (herInFront ? IN_FRONT : 0) }, her.walk.style]}
              >
                <PrincessFigure
                  width={herWidth}
                  princessId={record.princessId}
                  dressId={record.dressId}
                  move={her.move}
                  run={her.run}
                />
              </Animated.View>
            ))}
          {visit ? (
            <VisitScene
              width={together}
              event={visit.event}
              host={{ attribute, stage, worn: power.worn }}
              guest={{ attribute: visit.visitor.attribute }}
              special={visit.special}
            />
          ) : (
            alone > 0 && (
              <Animated.View style={[{ zIndex: depthOf(walk.y) }, walk.style]}>
                <Creature
                  width={alone}
                  attribute={attribute}
                  stage={stage}
                  action={behavior.action}
                  run={behavior.run}
                  worn={power.worn}
                />
              </Animated.View>
            )
          )}
        </View>
        {heart.id > 0 && !still && (
          <Animated.Text
            key={heart.id}
            style={[
              styles.heart,
              { left: heart.x - 20, top: heart.y - 24 },
              { animationName: HEART, animationDuration: 800, animationTimingFunction: "ease-out", animationFillMode: "both" },
            ]}
          >
            ♥
          </Animated.Text>
        )}
      </View>

      {children}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${petName || "還沒有名字"}，第 ${power.level} 級，取名字`}
        onPress={() => {
          audio.play("button");
          onRename();
        }}
        style={({ pressed: down }) => [styles.name, down && { transform: [{ scale: 0.96 }] }]}
      >
        <T bold color={COLORS.ink}>
          {petName || "取名字"}
        </T>
        <T bold size={0.8} color={COLORS.ink}>{`第 ${power.level} 級`}</T>
      </Pressable>

      {(said ?? speech.line) && (
        <View
          pointerEvents="none"
          style={[
            styles.bubble,
            { top: shortLandscape ? 8 : rem * 4.2 },
            said && styles.princessSays,
            visit && { alignSelf: speech.who === "host" ? "flex-start" : "flex-end" },
            // 跟著精靈靠過去一點，又不會超出畫面
            !visit && { transform: [{ translateX: (said ? (ladies[speaker]?.her.walk.x ?? 0) : walk.x) * 0.25 }] },
          ]}
        >
          <T bold live center size={shortLandscape ? 1 : 1.15} color={COLORS.ink}>
            {(said ?? speech.line)!.text}
          </T>
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: 0, borderRadius: 28, overflow: "hidden" },
  princess: { position: "absolute", left: "50%", bottom: 0 },
  princessSays: { borderWidth: 3, borderColor: COLORS.pink },
  floor: { position: "absolute", left: 0, right: 0, bottom: 10, alignItems: "center" },
  heart: { position: "absolute", width: 40, textAlign: "center", fontSize: 32, lineHeight: 38, color: COLORS.pink },
  name: { position: "absolute", top: 10, left: 10, maxWidth: "42%", minHeight: 48, justifyContent: "center", paddingHorizontal: 14, paddingVertical: 5, borderRadius: 18, backgroundColor: COLORS.star },
  bubble: { position: "absolute", alignSelf: "center", maxWidth: "90%", marginHorizontal: 12, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 18, backgroundColor: "#fff" },
});
