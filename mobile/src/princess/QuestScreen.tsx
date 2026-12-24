import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { companionOf, PRINCESSES, type Dress, type PrincessMove } from "@game/features/princesses/princesses";
import {
  QUEST_DRESS,
  QUEST_RIBBONS,
  questOf,
  questQuestions,
  sewing,
  type Quest,
} from "@game/features/princesses/quests";
import type { Game } from "@game/features/star-system/useGame";
import type { PrincessRecord } from "@game/shared/types/game";
import { RoomBackdrop, type Scenery } from "../room/RoomBackdrop";
import { useQuestions } from "../room/useQuestions";
import { canShow } from "../room/WordPicture";
import { COLORS } from "../ui/theme";
import { Button, Page, T, useAudio } from "../ui/ui";
import { PrincessFigure } from "./PrincessFigure";
import { Ribbon } from "./Ribbon";

const RIBBON_SIZE = 32;

/** 故事發生的地方；沒列到的在花園 */
const SCENES: Record<string, Scenery> = {
  "snow-white": "forest",
  cinderella: "bedroom",
  "sleeping-beauty": "forest",
  mermaid: "sea",
  kaguya: "space",
  star: "space",
};

interface Props {
  game: Game;
  onExit(): void;
  onCloset(): void;
}

/** 公主今天的任務；沒有公主時不會打開 */
export function QuestScreen(props: Props) {
  const record = companionOf(props.game.snapshot.princesses);
  const quest = record && questOf(record.princessId);
  return record && quest ? <Story {...props} record={record} quest={quest} /> : null;
}

/** 請孩子幫忙 → 答題，公主一步一步走到目的地 → 得到緞帶，存夠就做好一件洋裝 */
function Story({ game, onExit, onCloset, record, quest }: Props & { record: PrincessRecord; quest: Quest }) {
  const audio = useAudio();
  const scenery = SCENES[quest.princessId] ?? "garden";
  useEffect(() => () => audio.hush(), [audio]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [phase, setPhase] = useState<"asking" | "helping" | "saved" | "failed">("asking");
  // 完成任務後，公主跳起舞來，換成她的華爾滋
  const music = phase === "saved" ? "princess" : scenery;
  useEffect(() => audio.music(music), [audio, music]);
  const [dress, setDress] = useState<Dress>();
  const [acting, setActing] = useState<{ move?: PrincessMove; run: number }>({ move: "wave", run: 1 });
  const move = (next: PrincessMove) => setActing(({ run }) => ({ move: next, run: run + 1 }));
  const { question, total, cleared, finished, found, line, say, askAgain, cards } = useQuestions(
    () => questQuestions(quest, canShow),
    { active: phase === "helping", review: true, onRight: () => move("walk") },
  );
  const name = PRINCESSES.find((p) => p.id === record.princessId)?.name ?? "公主";
  const { next } = sewing(game.snapshot.questDays);

  useEffect(() => say(quest.ask), [quest]);
  useEffect(() => {
    if (finished) void save();
  }, [finished]);

  async function save() {
    const made = next && next.ribbons + 1 >= next.needed ? next.dress : undefined;
    if (!(await game.finishQuest(record.princessId))) {
      setPhase("failed");
      return;
    }
    setDress(made);
    setPhase("saved");
    audio.play("evolved");
    say(made ? QUEST_DRESS : QUEST_RIBBONS[Math.floor(Math.random() * QUEST_RIBBONS.length)]!);
    move(made ? "twirl" : "curtsy");
  }

  const done = phase === "saved";
  const card = Math.min((size.width - 48) / 3, size.height * 0.34, 190);
  const figure = Math.min(size.width * 0.66, size.height * (done ? 0.7 : 0.55), 420);
  // 從左邊出發，會的題目越多就越靠近右邊的目的地
  const left = done ? (size.width - figure) / 2 : (size.width * 0.86 - figure) * (cleared / total);
  return (
    <Page fixed title={`${name}的任務`} onExit={onExit}>
      <View
        style={styles.scene}
        onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
      >
        <RoomBackdrop scenery={scenery} />
        {size.width > 0 && (
          <>
            {!done && (
              <Text allowFontScaling={false} style={[styles.goal, { fontSize: size.width * 0.13 }]}>
                {quest.goal}
              </Text>
            )}
            <View pointerEvents="none" style={[styles.princess, { left }]}>
              <PrincessFigure
                width={figure}
                princessId={record.princessId}
                dressId={dress?.id ?? record.dressId}
                move={acting.move}
                run={acting.run}
              />
            </View>
            <View pointerEvents="none" style={styles.bubble}>
              <T bold live center size={1.15} color={COLORS.ink}>
                {line?.text ?? ""}
              </T>
            </View>
            {cards(card)}
          </>
        )}
      </View>
      {done ? (
        <Ribbons dress={dress} game={game} />
      ) : phase === "failed" ? (
        <T center color={COLORS.star}>
          還沒存好，再試一次！
        </T>
      ) : (
        <View accessible accessibilityLabel={`答對 ${cleared} 題，共 ${total} 題`} style={styles.ribbons}>
          {Array.from({ length: cleared }, (_, i) => (
            <Ribbon key={i} size={RIBBON_SIZE} />
          ))}
          <T color={COLORS.star}>{"・".repeat(total - cleared)}</T>
        </View>
      )}
      <View style={styles.buttons}>
        {phase === "asking" && (
          <Button kind="primary" size={1.3} style={styles.grow} onPress={() => setPhase("helping")}>
            我來幫你！
          </Button>
        )}
        {question && (
          <Button kind="primary" silent disabled={found} style={styles.grow} onPress={askAgain}>
            再聽一次
          </Button>
        )}
        {phase === "failed" && (
          <Button kind="primary" disabled={game.busy} style={styles.grow} onPress={() => void save()}>
            再試一次
          </Button>
        )}
        {done && (
          <>
            {dress && (
              <Button kind="primary" style={styles.grow} onPress={onCloset}>
                去衣櫥換上
              </Button>
            )}
            <Button kind="pink" style={styles.grow} onPress={onExit}>
              明天見！
            </Button>
          </>
        )}
      </View>
    </Page>
  );
}

/** 剛得到的緞帶，和下一件洋裝還差多少 */
function Ribbons({ dress, game }: { dress?: Dress; game: Game }) {
  const { next } = sewing(game.snapshot.questDays);
  if (dress) {
    return (
      <T bold center size={1.2} color={COLORS.star}>
        {`緞帶存夠了，做好${dress.name}洋裝！`}
      </T>
    );
  }
  return next ? <RibbonRow {...next} /> : null;
}

/** 已經有的緞帶是亮的，還缺的是暗的 */
export function RibbonRow({ dress, ribbons, needed }: { dress: Dress; ribbons: number; needed: number }) {
  return (
    <View accessible accessibilityLabel={`${dress.name}洋裝，緞帶 ${ribbons} 條，需要 ${needed} 條`} style={styles.ribbons}>
      {Array.from({ length: needed }, (_, i) => (
        <Ribbon key={i} size={RIBBON_SIZE} missing={i >= ribbons} />
      ))}
      <T bold color={COLORS.star}>{`→ ${dress.name}洋裝`}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { flex: 1, minHeight: 0, borderRadius: 28, overflow: "hidden" },
  goal: { position: "absolute", right: 8, bottom: "8%" },
  princess: { position: "absolute", bottom: 4 },
  bubble: { alignSelf: "center", marginTop: 12, marginHorizontal: 12, maxWidth: "90%", paddingHorizontal: 18, paddingVertical: 8, borderRadius: 18, backgroundColor: "#fff" },
  buttons: { flexDirection: "row", gap: 8 },
  grow: { flexGrow: 1 },
  ribbons: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 4, minHeight: RIBBON_SIZE },
});
