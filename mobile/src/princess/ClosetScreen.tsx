import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import {
  companionOf,
  companionsOf,
  ROOM_PRINCESSES,
  dressUpLine,
  helloLine,
  PRINCESSES,
  princessProgress,
  type PrincessMove,
} from "@game/features/princesses/princesses";
import { dressesOf, questStatus, seasonsVisited, sewing } from "@game/features/princesses/quests";
import type { Line } from "@game/engine/dialogue-engine/lines";
import { starsCollected, starsCollectedToday } from "@game/features/star-collection/collection";
import type { Game } from "@game/features/star-system/useGame";
import { StillContext } from "../motion";
import { RoomBackdrop } from "../room/RoomBackdrop";
import { COLORS, useLayout } from "../ui/theme";
import { Button, Page, T, useAudio } from "../ui/ui";
import { PrincessFigure } from "./PrincessFigure";
import { RibbonRow } from "./QuestScreen";

/** 選公主、換洋裝；選好就跟在小星獸身邊 */
export function ClosetScreen({ game, onExit, onQuest }: { game: Game; onExit(): void; onQuest(): void }) {
  const audio = useAudio();
  useEffect(() => audio.music("princess"), [audio]);
  useEffect(() => () => audio.hush(), [audio]);
  const { shortLandscape, tablet } = useLayout();
  const { princesses, questDays, transactions } = game.snapshot;
  const now = new Date();
  const record = companionOf(princesses);
  // 最近選的幾位會一起到我的家；首頁只出現前兩位
  const company = companionsOf(princesses, ROOM_PRINCESSES);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [acting, setActing] = useState<{ move?: PrincessMove; run: number }>({ run: 0 });
  const [line, setLine] = useState<Line>();
  const { knocking, next, remaining } = princessProgress(starsCollected(transactions), princesses, now);
  const quest = questStatus(questDays, starsCollectedToday(transactions, now), now);
  const { next: sewn } = sewing(questDays);

  async function wear(princessId: string, dressId: string, said: Line, move: PrincessMove) {
    audio.play("tap");
    if (!(await game.dressPrincess(princessId, dressId))) return;
    setActing(({ run }) => ({ move, run: run + 1 }));
    setLine(said);
    audio.speak(said, true);
  }

  const card = tablet ? 108 : 78;
  const figure = Math.min(size.width, (size.height - (shortLandscape ? 8 : 64)) * (240 / 220));
  const quests = (
    <>
      {record && sewn && <RibbonRow {...sewn} />}
      {record && (
        <Button kind="pink" disabled={quest.state !== "ready"} onPress={onQuest}>
          {quest.state === "stars"
            ? `今天再得 ${quest.remaining} 顆星星，就能幫公主`
            : quest.state === "done"
              ? "今天幫過忙了，明天見！"
              : "🎀 幫公主的忙"}
        </Button>
      )}
    </>
  );
  return (
    <Page fixed title="公主衣櫥" onExit={onExit}>
      <View style={[styles.frame, shortLandscape && styles.frameWide]}>
        <View style={[styles.side, shortLandscape && { flex: 1.1 }]}>
          <View
            style={styles.mirror}
            onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
          >
            <RoomBackdrop scenery="bedroom" />
            {line && (
              <View pointerEvents="none" style={[styles.bubble, shortLandscape && styles.bubbleAside]}>
                <T bold live center color={COLORS.ink}>
                  {line.text}
                </T>
              </View>
            )}
            {record && figure > 0 && (
              <View style={[styles.stand, shortLandscape && styles.standAside]}>
                <PrincessFigure
                  width={figure}
                  princessId={record.princessId}
                  dressId={record.dressId}
                  move={acting.move}
                  run={acting.run}
                />
              </View>
            )}
          </View>
          {shortLandscape && quests}
        </View>
        <View style={[styles.choices, shortLandscape && { flex: 1 }]}>
          <StillContext.Provider value>
            <ScrollView horizontal style={styles.row} contentContainerStyle={styles.rowBody} accessibilityLabel="選公主">
              {PRINCESSES.map((princess) => {
                const here = princesses.find((p) => p.princessId === princess.id);
                return (
                  <Pressable
                    key={princess.id}
                    accessibilityRole="button"
                    accessibilityLabel={here ? `${princess.name}${company.includes(here) ? "，在小星獸家" : ""}` : "還沒來的公主"}
                    accessibilityState={{ disabled: !here, selected: here !== undefined && here === record }}
                    disabled={!here || game.busy}
                    onPress={() => here && void wear(princess.id, here.dressId, helloLine(princess), "wave")}
                    style={[styles.card, { width: card }, here && here === record && styles.selected]}
                  >
                    {here ? (
                      <PrincessFigure width={card - 8} princessId={princess.id} dressId={here.dressId} />
                    ) : (
                      <View style={[styles.unknown, { height: ((card - 8) * 220) / 240 }]}>
                        <T bold size={1.8} color={COLORS.muted}>
                          ？
                        </T>
                      </View>
                    )}
                    <T bold center size={0.8}>
                      {here ? princess.name : `★ ${princess.stars}`}
                    </T>
                    {here && company.includes(here) && (
                      <View style={styles.home} pointerEvents="none">
                        <T size={0.9}>🏠</T>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
            <ScrollView style={styles.dresses} contentContainerStyle={styles.dressBody} accessibilityLabel="選洋裝">
              {record &&
                dressesOf(princesses, questDays, seasonsVisited(transactions, now)).map((dress) => (
                  <Pressable
                    key={dress.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${dress.name}洋裝`}
                    accessibilityState={{ selected: dress.id === record.dressId }}
                    disabled={game.busy}
                    onPress={() => void wear(record.princessId, dress.id, dressUpLine(dress), "twirl")}
                    style={[styles.card, { width: card }, dress.id === record.dressId && styles.selected]}
                  >
                    <PrincessFigure width={card - 8} princessId={record.princessId} dressId={dress.id} />
                    <T bold center size={0.8}>
                      {dress.name}
                    </T>
                  </Pressable>
                ))}
            </ScrollView>
          </StillContext.Provider>
          {!shortLandscape && quests}
          {(knocking || (next && remaining === 0)) && (
            <T center color={COLORS.star}>
              {knocking ? "有人在敲門，回首頁看看！" : "明天會有新的公主來玩！"}
            </T>
          )}
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  home: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffffdd",
  },
  frame: { flex: 1, gap: 10, minHeight: 0 },
  frameWide: { flexDirection: "row", gap: 16 },
  side: { flex: 1, minHeight: 0, gap: 6 },
  mirror: { flex: 1, minHeight: 0, borderRadius: 28, overflow: "hidden" },
  stand: { position: "absolute", left: 0, right: 0, bottom: 4, alignItems: "center" },
  // 橫放時高度不夠，對話在左邊、公主在右邊
  standAside: { left: "50%" },
  bubbleAside: { alignSelf: "flex-start", maxWidth: "54%", marginLeft: 8 },
  bubble: { alignSelf: "center", marginTop: 8, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 16, backgroundColor: "#fff" },
  choices: { flex: 1.25, gap: 8, minHeight: 0 },
  row: { flexGrow: 0, flexShrink: 0 },
  rowBody: { gap: 8 },
  dresses: { flex: 1 },
  dressBody: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  card: { alignItems: "center", paddingVertical: 4, borderWidth: 3, borderColor: "transparent", borderRadius: 16, backgroundColor: COLORS.panel },
  selected: { borderColor: COLORS.star },
  unknown: { alignItems: "center", justifyContent: "center" },
});
