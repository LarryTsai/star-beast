import { Pressable, StyleSheet, Text, View } from "react-native";
import { ANSWER_STEP, ASK_STEP, resultOf, type MathStory } from "@game/features/vocabulary/mathGame";
import { COLORS } from "../ui/theme";
import { Picture } from "./WordPicture";

/** 一行排幾個；直的畫面排成兩個一行比較大，橫的畫面排成五個一行 */
const LAYOUTS = [2, 3, 5];
/** 加號、等號各佔幾格寬，和每組左右留的空白 */
const SIGN_COLUMNS = 0.8;
const PADDING_COLUMNS = 0.4;
/** 數字佔的高度，用格子算 */
const NUMBER_ROWS = 1.2;
const LARGEST_CELL = 60;

const columnsOf = (n: number, perRow: number) => (perRow === 2 && n <= 3 ? 1 : n === 4 ? 2 : Math.min(n, perRow));

/** 三組用一樣大的圖；從幾種排法挑圖最大的，孩子才數得清楚 */
function layoutFor(counts: readonly [number, number, number], width: number, height: number) {
  return LAYOUTS.map((perRow) => {
    // 答案那格固定一樣寬，不會從大小看出答案
    const columns = columnsOf(counts[0], perRow) + columnsOf(counts[1], perRow) + perRow + PADDING_COLUMNS * 3 + SIGN_COLUMNS * 2;
    const rows = Math.max(...counts.map((n) => Math.ceil(n / columnsOf(n, perRow))));
    const cell = Math.floor(Math.min((width - 30) / columns, (height - 20) / (rows + NUMBER_ROWS), LARGEST_CELL));
    return { perRow, rows, cell };
  }).reduce((best, next) => (next.cell > best.cell ? next : best));
}

interface Props {
  story: MathStory;
  /** 題目唸到第幾段；沒有在唸題目時是 undefined */
  asking?: number;
  /** 答對後，答案唸到第幾段；還沒答對是 undefined */
  answering?: number;
  width: number;
  height: number;
  onPress(): void;
}

/** 加減法的算式：每組圖下面寫著數字，唸到哪裡就亮哪裡；點一下再唸一次 */
export function MathFormula({ story, asking, answering, width, height, onPress }: Props) {
  const { move, start, change, item } = story;
  const answer = resultOf(story);
  const solved = answering !== undefined;
  const layout = layoutFor([start, change, answer], width, height);
  const { cell, perRow } = layout;
  // 唸到「減幾個」時，第一組劃掉一樣多個，剩下的就是答案
  const taken = move === "take" && (asking === undefined || asking >= ASK_STEP.change) ? change : 0;
  const box = { ...layout, picture: item.id, emoji: item.emoji };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${start} ${move === "add" ? "加" : "減"} ${change} 等於${solved ? ` ${answer}` : "多少"}，再聽一次`}
      disabled={solved}
      onPress={onPress}
      style={[styles.panel, { width, height }]}
    >
      <Group {...box} count={start} taken={taken} lit={asking === ASK_STEP.start} />
      <Sign cell={cell} lit={asking === ASK_STEP.sign}>
        {move === "add" ? "+" : "−"}
      </Sign>
      <Group {...box} count={change} lit={asking === ASK_STEP.change} />
      <Sign cell={cell} lit={asking === ASK_STEP.result || answering === ANSWER_STEP.equals}>
        =
      </Sign>
      <Group {...box} count={answer} hidden={!solved} columns={perRow} lit={asking === ASK_STEP.result || solved} />
    </Pressable>
  );
}

interface GroupProps {
  cell: number;
  perRow: number;
  rows: number;
  picture: string;
  emoji: string;
  count: number;
  /** 最後幾個劃掉 */
  taken?: number;
  /** 還不知道答案，畫問號 */
  hidden?: boolean;
  columns?: number;
  lit: boolean;
}

/** 一組東西和它的數字 */
function Group({ cell, perRow, rows, picture, emoji, count, taken = 0, hidden = false, columns, lit }: GroupProps) {
  const own = columnsOf(count, perRow);
  return (
    <View style={[styles.group, { width: cell * ((columns ?? own) + PADDING_COLUMNS) }, lit && styles.lit]}>
      {hidden ? (
        <Text allowFontScaling={false} style={[styles.number, { fontSize: cell * 1.9, lineHeight: cell * (rows + NUMBER_ROWS) }]}>
          ?
        </Text>
      ) : (
        <>
          <View style={[styles.things, { width: cell * own, height: cell * rows }]}>
            {Array.from({ length: count }, (_, i) => {
              const gone = i >= count - taken;
              return (
                <View key={i} style={{ width: cell, height: cell, alignItems: "center", justifyContent: "center" }}>
                  <View style={gone && styles.gone}>
                    <Picture picture={picture} emoji={emoji} size={cell * 0.92} />
                  </View>
                  {gone && (
                    <Text allowFontScaling={false} style={[styles.cross, { fontSize: cell * 0.8, lineHeight: cell }]}>
                      ✕
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
          <Text allowFontScaling={false} style={[styles.number, { fontSize: cell * 1.05, lineHeight: cell * NUMBER_ROWS }]}>
            {count}
          </Text>
        </>
      )}
    </View>
  );
}

function Sign({ cell, lit, children }: { cell: number; lit: boolean; children: string }) {
  return (
    <Text
      allowFontScaling={false}
      style={[styles.sign, { width: cell * SIGN_COLUMNS, fontSize: cell * 1.2, lineHeight: cell * 1.5 }, lit && styles.signLit]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  panel: { alignSelf: "center", flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 10, borderRadius: 24, borderWidth: 4, borderColor: "#fff", backgroundColor: "rgba(255, 253, 244, 0.96)" },
  group: { alignItems: "center", borderRadius: 14, borderWidth: 3, borderColor: "transparent", paddingVertical: 2 },
  lit: { borderColor: COLORS.star, backgroundColor: "#fff0b3" },
  things: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignContent: "center" },
  gone: { opacity: 0.25 },
  cross: { position: "absolute", left: 0, right: 0, textAlign: "center", fontWeight: "800", color: "#e0483e" },
  number: { fontWeight: "800", color: "#3d46b8", textAlign: "center", includeFontPadding: false },
  sign: { fontWeight: "800", color: COLORS.ink, textAlign: "center", includeFontPadding: false },
  signLit: { color: "#e07a00" },
});
