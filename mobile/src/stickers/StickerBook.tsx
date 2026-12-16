import { memo, useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { pageOf, STICKER_PAGES, STICKER_TOTAL, stickerThing } from "@game/features/stickers/stickers";
import type { Line } from "@game/engine/dialogue-engine/lines";
import type { Thing } from "@game/features/vocabulary/vocabulary";
import type { Sticker } from "@game/shared/types/game";
import { COLORS, useLayout } from "../ui/theme";
import { Button, Page, T, useAudio } from "../ui/ui";
import { StickerFigure } from "./StickerFigure";

interface Props {
  stickers: readonly Sticker[];
  /** 剛拆到的貼紙，直接翻到那一頁 */
  latest?: string;
  onExit(): void;
}

const GAP = 10;

/** 一個分類一頁；點貼紙會唸英文 */
export function StickerBook({ stickers, latest, onExit }: Props) {
  const audio = useAudio();
  useEffect(() => audio.music("encyclopedia"), [audio]);
  useEffect(() => () => audio.hush(), [audio]);
  const { width, tablet } = useLayout();
  const recent = latest ?? [...stickers].sort((a, b) => b.openedAt.localeCompare(a.openedAt))[0]?.picture;
  const [page, setPage] = useState(() => (recent && pageOf(recent)) || STICKER_PAGES[0]!);
  const [line, setLine] = useState<Line | undefined>(() => (latest ? stickerThing(latest)?.answer : undefined));
  const owned = new Set(stickers.map((s) => s.picture));
  const ownedIn = (things: Thing[]) => things.filter((thing) => owned.has(thing.picture)).length;
  const column = Math.min(width - 32, tablet ? 860 : 640);
  const columns = tablet ? 7 : column > 480 ? 6 : 4;
  // 捨去小數，避免剛好放不下而換行
  const slot = Math.floor((column - GAP * (columns - 1)) / columns);
  const count = ownedIn(page.things);
  const complete = count === page.things.length;
  const hint = complete
    ? "這一頁集滿了！好厲害！"
    : count > 0
      ? "點一點貼紙，聽聽看英文"
      : `拆貼紙時選「${page.topic.name}」，就會貼在這裡`;

  return (
    <Page title="貼紙簿" onExit={onExit} maxWidth={tablet ? 860 : 640}>
      <View style={styles.tabs}>
        {STICKER_PAGES.map((entry) => {
          const have = ownedIn(entry.things);
          return (
            <Button
              key={entry.topic.id}
              selected={entry === page}
              label={`${entry.topic.name}，${have} 張，共 ${entry.things.length} 張`}
              onPress={() => {
                setPage(entry);
                setLine(undefined);
              }}
              style={[styles.tab, have === 0 && entry !== page && styles.empty]}
            >
              <T size={1.4}>{entry.topic.emoji}</T>
              {have === entry.things.length && <T style={styles.crown}>👑</T>}
            </Button>
          );
        })}
      </View>
      <View style={styles.title}>
        <T heading center size={1.3}>
          {`${page.topic.emoji} ${page.topic.name}　${count} / ${page.things.length}`}
        </T>
        <T bold live center color={COLORS.star}>
          {line?.text ?? hint}
        </T>
      </View>
      <View style={[styles.sheet, complete && styles.complete]}>
        {page.things.map((thing) =>
          owned.has(thing.picture) ? (
            <Pressable
              key={thing.picture}
              accessibilityRole="button"
              accessibilityLabel={thing.name}
              onPress={() => {
                setLine(thing.answer);
                audio.speak(thing.answer, true);
              }}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <StickerFigure thing={thing} size={slot} />
            </Pressable>
          ) : (
            <Slot key={thing.picture} size={slot} />
          ),
        )}
      </View>
      <T center color={COLORS.muted}>{`一共收集了 ${stickers.length} 張，全部有 ${STICKER_TOTAL} 張`}</T>
    </Page>
  );
}

/** 還沒拿到的位置 */
const Slot = memo(function Slot({ size }: { size: number }) {
  return (
    <View
      accessible
      accessibilityLabel="還沒拿到的貼紙"
      style={[styles.slot, { width: size, height: size, borderRadius: size * 0.24 }]}
    >
      <T bold size={1.4} color={COLORS.muted}>
        ？
      </T>
    </View>
  );
});

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 },
  tab: { width: 52, minHeight: 52, paddingHorizontal: 0, paddingVertical: 0, borderRadius: 16 },
  empty: { opacity: 0.55 },
  crown: { position: "absolute", top: -8, right: -6 },
  title: { gap: 6 },
  sheet: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  complete: { borderRadius: 20, backgroundColor: "rgba(255, 210, 80, 0.22)" },
  slot: { alignItems: "center", justifyContent: "center", borderWidth: 2, borderStyle: "dashed", borderColor: COLORS.line },
  pressed: { transform: [{ scale: 0.92 }] },
});
