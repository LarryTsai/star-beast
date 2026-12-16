import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { actionSpec, type ActionId } from "@game/features/creature-system/actions";
import type { GearId } from "@game/features/creature-system/power";
import { makeGame, type Question } from "@game/features/vocabulary/findGame";
import { TOPICS, topicThings, type Topic } from "@game/features/vocabulary/topics";
import type { Thing } from "@game/features/vocabulary/vocabulary";
import { pickLine, type Line } from "@game/engine/dialogue-engine/lines";
import type { Creature as Form } from "@game/shared/types/game";
import { Creature } from "../creature/Creature";
import { COLORS } from "../ui/theme";
import { Button, T, useAudio } from "../ui/ui";
import { RoomBackdrop, type Scenery } from "./RoomBackdrop";
import { canShow, WordPicture } from "./WordPicture";

/** 等「再找找看」說完，再問一次 */
const ASK_AGAIN_MS = 2200;
/** 等單字和短句說完，再出下一題 */
const NEXT_MS = 4000;

/** 出過的題目先不再出；每個分類分開記，關掉 App 才重新開始 */
const played = new Map<string, Set<string>>();
function newGame(topic?: Topic): Question[] {
  const id = topic?.id ?? "all";
  if (!played.has(id)) played.set(id, new Set());
  return makeGame(topicThings(topic).filter(canShow), played.get(id));
}

interface Props {
  place: Scenery;
  me: Form;
  worn: readonly GearId[];
  onExit(): void;
  /** 和房間一樣的版面：上面是房間，下面是按鈕 */
  frame(room: ReactNode, controls: ReactNode): ReactNode;
}

/** 猜猜看：先選分類，精靈用英文問，孩子從三張圖裡選；答錯只鼓勵，不扣星星 */
export function FindGame(props: Props) {
  const [picked, setPicked] = useState<{ topic?: Topic }>();
  if (picked) return <Round {...props} topic={picked.topic} onChange={() => setPicked(undefined)} />;
  return props.frame(
    <View style={StyleSheet.absoluteFill}>
      <RoomBackdrop scenery={props.place} />
      <TopicPicker onPick={(topic) => setPicked({ topic })} />
    </View>,
    <Button onPress={props.onExit}>玩好了</Button>,
  );
}

const TILE_GAP = 8;

/** 分類一次全部看得到，依空間決定排幾欄，不用捲動 */
function TopicPicker({ onPick }: { onPick(topic?: Topic): void }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const audio = useAudio();
  const tiles: (Topic | undefined)[] = [undefined, ...TOPICS];
  // 找出能放大最多的欄數
  const layouts = [3, 4, 5, 6, 7].map((columns) => {
    const rows = Math.ceil(tiles.length / columns);
    const width = Math.floor((size.width - TILE_GAP * (columns + 1)) / columns);
    const height = Math.min(120, (size.height - 34 - TILE_GAP * (rows + 1)) / rows);
    return { width, height, fit: Math.min(width, height * 1.1) };
  });
  const { width, height } = layouts.reduce((best, next) => (next.fit > best.fit ? next : best));
  return (
    <View
      style={styles.picker}
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
    >
      <T heading center>
        想猜什麼？
      </T>
      {size.width > 0 && (
        <View style={styles.tiles}>
          {tiles.map((topic) => (
            <Pressable
              key={topic?.id ?? "all"}
              accessibilityRole="button"
              onPress={() => {
                audio.play("button");
                onPick(topic);
              }}
              style={({ pressed }) => [styles.tile, !topic && styles.all, { width, height }, pressed && styles.pressed]}
            >
              <Text allowFontScaling={false} style={{ fontSize: height * 0.4, lineHeight: height * 0.54 }}>
                {topic?.emoji ?? "🎲"}
              </Text>
              <T bold center size={0.85} color={COLORS.ink}>
                {topic?.name ?? "隨便玩"}
              </T>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

interface RoundProps extends Props {
  topic?: Topic;
  /** 換一個分類 */
  onChange(): void;
}

function Round({ place, me, worn, topic, onChange, onExit, frame }: RoundProps) {
  const audio = useAudio();
  const [game, setGame] = useState(() => newGame(topic));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [found, setFound] = useState(false);
  const [line, setLine] = useState<Line>();
  const [act, setAct] = useState<{ action?: ActionId; run: number }>({ run: 0 });
  const [size, setSize] = useState({ width: 0, height: 0 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const question = game[index];

  function say(next: Line) {
    setLine(next);
    audio.speak(next, true);
  }

  useEffect(() => {
    if (question) {
      say(question.target.question);
    } else {
      say(pickLine("findDone"));
      setAct(({ run }) => ({ action: "dance", run: run + 1 }));
    }
    // 換題或離開時，取消還沒說的話
    return () => {
      clearTimeout(timer.current);
      audio.hush();
    };
  }, [question, audio]);

  useEffect(() => {
    if (!act.action) return;
    const rest = setTimeout(() => setAct(({ run }) => ({ run })), actionSpec(act.action).durationMs ?? 0);
    return () => clearTimeout(rest);
  }, [act]);

  function choose(thing: Thing, { target }: Question) {
    if (found || wrong.includes(thing.picture)) return;
    clearTimeout(timer.current);
    if (thing !== target) {
      audio.play("tap");
      setWrong((before) => [...before, thing.picture]);
      say(pickLine("findAgain", line?.id));
      timer.current = setTimeout(() => say(target.question), ASK_AGAIN_MS);
      return;
    }
    audio.play("addStar");
    setFound(true);
    setAct(({ run }) => ({ action: "celebrate", run: run + 1 }));
    say(target.answer);
    timer.current = setTimeout(() => {
      setFound(false);
      setWrong([]);
      setIndex(index + 1);
    }, NEXT_MS);
  }

  function playAgain() {
    setGame(newGame(topic));
    setIndex(0);
  }

  const card = Math.min((size.width - 48) / 3, size.height * 0.34, 190);
  // 橫放手機時高度不夠，精靈縮到卡片下面剩的空間
  const creature = Math.min(size.width * 0.62, size.height * 0.42, size.height - card - 110);
  const room = (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
    >
      <RoomBackdrop scenery={place} />
      {size.width > 0 && (
        <>
          <View pointerEvents="none" style={[styles.creature, { width: creature, marginLeft: -creature / 2 }]}>
            <Creature width={creature} attribute={me.attribute} action={act.action} run={act.run} worn={worn} />
          </View>
          <View pointerEvents="none" style={styles.bubble}>
            <T bold live center size={1.15} color={COLORS.ink}>
              {line?.text ?? ""}
            </T>
          </View>
          {question && (
            <View style={styles.cards}>
              {question.choices.map((thing) => {
                const right = found && thing === question.target;
                const out = wrong.includes(thing.picture) || (found && !right);
                return (
                  <Pressable
                    key={`${index}-${thing.picture}`}
                    accessibilityRole="button"
                    accessibilityLabel={thing.name}
                    accessibilityState={{ disabled: out || found, selected: right }}
                    disabled={out || found}
                    onPress={() => choose(thing, question)}
                    style={({ pressed }) => [
                      styles.card,
                      { width: card, height: card },
                      right && styles.right,
                      out && styles.out,
                      pressed && styles.pressed,
                    ]}
                  >
                    <WordPicture thing={thing} size={card * 0.76} />
                  </Pressable>
                );
              })}
            </View>
          )}
        </>
      )}
    </View>
  );
  const controls = (
    <>
      <T center color={COLORS.muted}>
        {`${topic?.name ?? "隨便玩"}　`}
        {question ? `第 ${index + 1} 題，共 ${game.length} 題` : `${game.length} 題都完成了！`}
      </T>
      <View style={styles.buttons}>
        {question ? (
          <Button
            kind="primary"
            silent
            disabled={found}
            style={styles.grow}
            onPress={() => {
              clearTimeout(timer.current);
              say(question.target.question);
            }}
          >
            再聽一次
          </Button>
        ) : (
          <Button kind="primary" style={styles.grow} onPress={playAgain}>
            再玩一次
          </Button>
        )}
        <Button style={styles.grow} onPress={onChange}>
          換題目
        </Button>
        <Button style={styles.grow} onPress={onExit}>
          玩好了
        </Button>
      </View>
    </>
  );
  return frame(room, controls);
}

const styles = StyleSheet.create({
  picker: { flex: 1, alignItems: "center", justifyContent: "center", gap: TILE_GAP, backgroundColor: "rgba(27, 31, 77, 0.55)" },
  tiles: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: TILE_GAP },
  tile: { alignItems: "center", justifyContent: "center", borderRadius: 18, borderWidth: 3, borderColor: "#fff", backgroundColor: "#fffdf4" },
  all: { borderColor: COLORS.star, backgroundColor: "#fff0b3" },
  creature: { position: "absolute", left: "50%", bottom: "3%" },
  bubble: { alignSelf: "center", marginTop: 12, marginHorizontal: 12, maxWidth: "90%", paddingHorizontal: 18, paddingVertical: 8, borderRadius: 18, backgroundColor: "#fff" },
  cards: { flexDirection: "row", justifyContent: "center", gap: 12, marginTop: 14 },
  card: { alignItems: "center", justifyContent: "center", borderRadius: 24, borderWidth: 4, borderColor: "#fff", backgroundColor: "#fffdf4" },
  right: { borderColor: COLORS.star, transform: [{ scale: 1.06 }] },
  out: { opacity: 0.35 },
  pressed: { transform: [{ scale: 0.95 }] },
  buttons: { flexDirection: "row", gap: 8 },
  grow: { flexGrow: 1 },
});
