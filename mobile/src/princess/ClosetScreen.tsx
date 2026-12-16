import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import {
  companionOf,
  dressesOf,
  dressLine,
  helloLine,
  PRINCESSES,
  princessProgress,
  type PrincessMove,
} from "@game/features/princesses/princesses";
import type { Line } from "@game/engine/dialogue-engine/lines";
import { starsCollected } from "@game/features/star-collection/collection";
import type { Game } from "@game/features/star-system/useGame";
import { StillContext } from "../motion";
import { RoomBackdrop } from "../room/RoomBackdrop";
import { COLORS, useLayout } from "../ui/theme";
import { Page, T, useAudio } from "../ui/ui";
import { PrincessFigure } from "./PrincessFigure";

/** 選公主、換洋裝；選好就跟在小星獸身邊 */
export function ClosetScreen({ game, onExit }: { game: Game; onExit(): void }) {
  const audio = useAudio();
  useEffect(() => audio.music("bedroom"), [audio]);
  useEffect(() => () => audio.hush(), [audio]);
  const { shortLandscape, tablet } = useLayout();
  const { princesses, transactions } = game.snapshot;
  const record = companionOf(princesses);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [acting, setActing] = useState<{ move?: PrincessMove; run: number }>({ run: 0 });
  const [line, setLine] = useState<Line>();
  const { knocking, next, remaining } = princessProgress(starsCollected(transactions), princesses, new Date());

  async function wear(princessId: string, dressId: string, said: Line, move: PrincessMove) {
    audio.play("tap");
    if (!(await game.dressPrincess(princessId, dressId))) return;
    setActing(({ run }) => ({ move, run: run + 1 }));
    setLine(said);
    audio.speak(said, true);
  }

  const card = tablet ? 108 : 78;
  const figure = Math.min(size.width, (size.height - (shortLandscape ? 8 : 64)) * (240 / 220));
  return (
    <Page fixed title="公主衣櫥" onExit={onExit}>
      <View style={[styles.frame, shortLandscape && styles.frameWide]}>
        <View
          style={[styles.mirror, shortLandscape && { flex: 1.1 }]}
          onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
        >
          <RoomBackdrop scenery="bedroom" />
          {line && (
            <View pointerEvents="none" style={styles.bubble}>
              <T bold live center color={COLORS.ink}>
                {line.text}
              </T>
            </View>
          )}
          {record && figure > 0 && (
            <View style={styles.stand}>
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
        <View style={[styles.choices, shortLandscape && { flex: 1 }]}>
          <StillContext.Provider value>
            <ScrollView horizontal style={styles.row} contentContainerStyle={styles.rowBody} accessibilityLabel="選公主">
              {PRINCESSES.map((princess) => {
                const here = princesses.find((p) => p.princessId === princess.id);
                return (
                  <Pressable
                    key={princess.id}
                    accessibilityRole="button"
                    accessibilityLabel={here ? princess.name : "還沒來的公主"}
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
                  </Pressable>
                );
              })}
            </ScrollView>
            <ScrollView style={styles.dresses} contentContainerStyle={styles.dressBody} accessibilityLabel="選洋裝">
              {record &&
                dressesOf(princesses).map((dress) => (
                  <Pressable
                    key={dress.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${dress.name}洋裝`}
                    accessibilityState={{ selected: dress.id === record.dressId }}
                    disabled={game.busy}
                    onPress={() => void wear(record.princessId, dress.id, dressLine(dress), "twirl")}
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
          <T center color={COLORS.star}>
            {knocking
              ? "有人在敲門，回首頁看看！"
              : next
                ? remaining
                  ? `再 ${remaining} 顆星星，就有新的公主來玩！`
                  : "明天會有新的公主來玩！"
                : "公主都到齊了！"}
          </T>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, gap: 10, minHeight: 0 },
  frameWide: { flexDirection: "row", gap: 16 },
  mirror: { flex: 1, minHeight: 0, borderRadius: 28, overflow: "hidden" },
  stand: { position: "absolute", left: 0, right: 0, bottom: 4, alignItems: "center" },
  bubble: { alignSelf: "center", marginTop: 8, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 16, backgroundColor: "#fff" },
  choices: { flex: 1, gap: 8, minHeight: 0 },
  row: { flexGrow: 0, flexShrink: 0 },
  rowBody: { gap: 8 },
  dresses: { flex: 1 },
  dressBody: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  card: { alignItems: "center", paddingVertical: 4, borderWidth: 3, borderColor: "transparent", borderRadius: 16, backgroundColor: COLORS.panel },
  selected: { borderColor: COLORS.star },
  unknown: { alignItems: "center", justifyContent: "center" },
});
