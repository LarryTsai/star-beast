import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { actionSpec, type ActionId } from "@game/features/creature-system/actions";
import { CREATURES } from "@game/features/creature-system/creatures";
import type { MusicScene, SoundEffect } from "@game/engine/audio-engine/effects";
import { pickLine } from "@game/engine/dialogue-engine/lines";
import { Creature } from "../creature/Creature";
import { REDUCED_TRANSFORM_MS, Transformation, TRANSFORM_MS } from "../evolution/EvolutionCeremony";
import { useStill } from "../motion";
import { COLORS, useLayout } from "../ui/theme";
import { Button, Page, T, Tabs, useAudio } from "../ui/ui";

/** 動作分組；名稱給爸媽看，順序照孩子最常看到的排 */
const GROUPS: { tab: string; actions: [ActionId, string][] }[] = [
  {
    tab: "招牌",
    actions: [
      ["zap", "閃電衝刺"],
      ["glow", "發光飄浮"],
    ],
  },
  {
    tab: "搞笑",
    actions: [
      ["dance", "跳舞"],
      ["chaseTail", "追尾巴"],
      ["chaseStar", "追星星"],
      ["tumble", "跌倒"],
      ["sneeze", "打噴嚏"],
    ],
  },
  {
    tab: "摸摸",
    actions: [
      ["headPat", "摸頭"],
      ["bodyTickle", "搔癢"],
      ["feetJump", "摸腳"],
      ["tailSurprise", "拉尾巴"],
      ["hug", "抱抱"],
    ],
  },
  {
    tab: "星星",
    actions: [
      ["celebrate", "開心"],
      ["ponder", "想一想"],
    ],
  },
  {
    tab: "平常",
    actions: [
      ["walk", "走路"],
      ["lookAround", "東張西望"],
      ["stretch", "伸懶腰"],
      ["yawn", "打哈欠"],
      ["sit", "坐下"],
      ["smallHop", "小跳"],
      ["watchStar", "看星星"],
      ["nap", "睡午覺"],
    ],
  },
];

const SOUNDS: [SoundEffect, string][] = [
  ["addStar", "加星星"],
  ["subtractStar", "扣星星"],
  ["button", "按鈕"],
  ["tap", "輕點"],
  ["visitor", "朋友來了"],
  ["knock", "敲門"],
  ["evolving", "進化中"],
  ["evolved", "進化完成"],
];

const MUSIC: [MusicScene, string][] = [
  ["home", "首頁"],
  ["bedroom", "房間"],
  ["garden", "花園"],
  ["space", "太空"],
  ["forest", "森林"],
  ["sea", "海邊"],
  ["lunarNewYear", "農曆新年"],
  ["lantern", "元宵節"],
  ["childrensDay", "兒童節"],
  ["dragonBoat", "端午節"],
  ["moonFestival", "中秋節"],
  ["halloween", "萬聖節"],
  ["christmas", "聖誕節"],
  ["encyclopedia", "圖鑑"],
  ["visit", "串門子"],
  ["evolution", "進化"],
  ["gift", "開禮物"],
  ["princess", "公主"],
];

const TABS = [...GROUPS.map(({ tab }) => [tab, tab] as const), ["音效", "音效"] as const, ["配樂", "配樂"] as const];

/** 星星動作同時播的音效，和實際遊戲一樣 */
const ACTION_SOUND: Partial<Record<ActionId, SoundEffect>> = { celebrate: "addStar", ponder: "subtractStar" };

interface Props {
  onExit(): void;
}

/** 給爸媽看所有動作、咒語、變身、音效和配樂；只是展示，不會改到遊戲進度 */
export function TheaterScreen({ onExit }: Props) {
  const audio = useAudio();
  const still = useStill();
  const { landscape, tablet } = useLayout();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const size = Math.max(0, Math.min(box.width * 0.8, box.height * 1.05, tablet ? 420 : 300));
  const [tab, setTab] = useState(GROUPS[0]!.tab);

  const [formIndex, setFormIndex] = useState(0);
  const [show, setShow] = useState<{ action?: ActionId; run: number }>({ run: 0 });
  const [changing, setChanging] = useState<number>();
  const [scene, setScene] = useState<MusicScene>("home");
  const [caption, setCaption] = useState(" ");
  const lastLine = useRef<string | undefined>(undefined);

  useEffect(() => audio.music(scene), [audio, scene]);

  const form = CREATURES[formIndex]!;

  function act(id: ActionId) {
    setShow((s) => ({ action: id, run: s.run + 1 }));
    const sound = ACTION_SOUND[id];
    if (sound) audio.play(sound);
    const pool = actionSpec(id).lines;
    if (!pool) return setCaption(" ");
    const line = pickLine(pool, lastLine.current);
    lastLine.current = line.id;
    setCaption(line.text);
    audio.speak(line, true);
  }

  function transform(target: number) {
    if (changing !== undefined || target === formIndex) return;
    setChanging(target);
    setShow({ run: 0 });
    setCaption(" ");
    audio.play("evolving");
    setTimeout(
      () => {
        audio.play("evolved");
        setFormIndex(target);
        setChanging(undefined);
      },
      still ? REDUCED_TRANSFORM_MS : TRANSFORM_MS,
    );
  }

  const busy = changing !== undefined;
  const group = GROUPS.find((g) => g.tab === tab);
  return (
    <Page fixed title="動作劇場" onExit={onExit}>
      <View style={[styles.frame, landscape && styles.frameWide]}>
        {/* 精靈一直在畫面上，按下面的按鈕馬上看得到 */}
        <View style={styles.grow}>
          <View
            style={styles.stage}
            onLayout={({ nativeEvent: { layout } }) => setBox({ width: layout.width, height: layout.height })}
          >
            {size > 0 &&
              (busy ? (
                <Transformation before={form} after={CREATURES[changing]!} size={size} reach={size * 0.55} />
              ) : (
                <Creature width={size} attribute={form.attribute} stage={form.stage} action={show.action} run={show.run} />
              ))}
          </View>
          <T bold live center color={COLORS.star}>
            {caption}
          </T>
          <View style={styles.row}>
            {CREATURES.map((c, index) => (
              <Button
                key={c.id}
                kind={index === formIndex ? "primary" : "pink"}
                disabled={busy}
                label={`變身成${c.name}`}
                onPress={() => transform(index)}
                style={styles.cell}
              >
                {c.name}
              </Button>
            ))}
          </View>
        </View>

        <View style={landscape ? styles.grow : undefined}>
          <Tabs tabs={TABS} value={tab} onChange={setTab} />
          <View style={[styles.panel, landscape && styles.panelWide]}>
            {group?.actions.map(([id, name]) => {
              const only = actionSpec(id).attribute;
              // 招牌動作只有對應的型態會做；其他型態按了先變身
              const owner = only ? CREATURES.findIndex((c) => c.attribute === only) : formIndex;
              return (
                <Button
                  key={id}
                  kind={only ? "pink" : "plain"}
                  disabled={busy}
                  onPress={() => (owner === formIndex ? act(id) : transform(owner))}
                  style={styles.cell}
                >
                  {owner === formIndex ? name : `先變${CREATURES[owner]!.name}`}
                </Button>
              );
            })}
            {tab === "音效" &&
              SOUNDS.map(([id, name]) => (
                <Button key={id} silent onPress={() => audio.play(id)} style={styles.cell}>
                  {name}
                </Button>
              ))}
            {tab === "配樂" &&
              MUSIC.map(([id, name]) => (
                <Button key={id} size={0.9} kind={id === scene ? "primary" : "plain"} onPress={() => setScene(id)} style={[styles.song, landscape && styles.songWide]}>
                  {name}
                </Button>
              ))}
          </View>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, gap: 10, minHeight: 0 },
  frameWide: { flexDirection: "row", gap: 20 },
  grow: { flex: 1, minHeight: 0, gap: 8 },
  stage: { flex: 1, minHeight: 0, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  row: { flexDirection: "row", gap: 8 },
  /** 高度固定，換分頁時上面的精靈不會忽大忽小 */
  panel: { minHeight: 268, flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start", gap: 6, paddingTop: 8 },
  panelWide: { minHeight: 0, flex: 1 },
  cell: { flexGrow: 1, flexBasis: "30%", paddingHorizontal: 4 },
  songWide: { flexBasis: "18%" },
  song: { flexGrow: 1, flexBasis: "22%", minWidth: 0, paddingHorizontal: 2 },
});
