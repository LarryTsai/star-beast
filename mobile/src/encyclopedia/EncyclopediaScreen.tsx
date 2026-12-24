import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { actionSpec, signatureActions, type ActionId } from "@game/features/creature-system/actions";
import { ATTRIBUTE_NAMES, creatureById, CREATURES } from "@game/features/creature-system/creatures";
import { pickLine, type Line } from "@game/engine/dialogue-engine/lines";
import type { Creature as Form } from "@game/shared/types/game";
import type { GameSnapshot } from "@game/storage/repositories/gameRepository";
import { Creature } from "../creature/Creature";
import { StillContext } from "../motion";
import { COLORS, useLayout } from "../ui/theme";
import { Button, Page, T, useAudio } from "../ui/ui";

/** 一欄是一個階段，由左到右越長越大；同一排是同一條進化路線 */
const STAGES = [...new Set(CREATURES.map((c) => c.stage))].map((stage) => CREATURES.filter((c) => c.stage === stage));
const GAP = 8;

/** 每隻精靈都能展示的動作，再加上自己的專屬動作 */
const SHOWCASE: [ActionId, string][] = [
  ["dance", "跳舞"],
  ["chaseTail", "追尾巴"],
  ["hug", "抱抱"],
];
const SIGNATURE_NAMES: Partial<Record<ActionId, string>> = { zap: "閃電衝刺", glow: "發光飄浮" };

const dateOf = (iso: string) => {
  const date = new Date(iso);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

export function EncyclopediaScreen({ snapshot, onExit }: { snapshot: GameSnapshot; onExit(): void }) {
  const audio = useAudio();
  useEffect(() => audio.music("encyclopedia"), [audio]);
  const { width, tablet } = useLayout();
  const [selected, setSelected] = useState(snapshot.profile.currentCreatureId);
  const unlockedAt = new Map(snapshot.unlocked.map((u) => [u.creatureId, u.unlockedAt]));
  const creature = creatureById(selected);
  const metAt = unlockedAt.get(creature.id);
  const journey = [...snapshot.unlocked].sort((a, b) => a.unlockedAt.localeCompare(b.unlockedAt));
  const page = tablet ? 860 : 640;

  // 扣掉頁面留白、欄距和框線
  const picture = Math.floor((Math.min(width - 48, page) - GAP * (STAGES.length - 1)) / STAGES.length) - 12;

  return (
    <Page title="精靈圖鑑" onExit={onExit} maxWidth={page}>
      <View style={styles.collection}>
        {STAGES.map((forms) => (
          <View key={forms[0]!.stage} style={styles.stage}>
            {forms.map((c) => {
              const known = unlockedAt.has(c.id);
              return (
                <Pressable
                  key={c.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: c.id === selected }}
                  accessibilityLabel={known ? c.name : "還沒遇見的精靈"}
                  onPress={() => {
                    audio.play("button");
                    setSelected(c.id);
                  }}
                  style={[styles.entry, c.id === selected && styles.selected]}
                >
                  <StillContext.Provider value>
                    <View style={!known && styles.shadow}>
                      <Creature width={picture} attribute={c.attribute} stage={c.stage} />
                    </View>
                  </StillContext.Provider>
                  <T bold center>
                    {known ? c.name : "？？？"}
                  </T>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {metAt ? (
        <Details key={creature.id} creature={creature} metAt={metAt} condition={conditionOf(creature, snapshot)} />
      ) : (
        <View style={styles.details}>
          <T heading size={1.2}>
            還沒遇見的精靈
          </T>
          <T center>{conditionOf(creature, snapshot)}</T>
          <T center>給精靈更多星星，就有機會遇見牠！</T>
        </View>
      )}

      <View>
        <T heading size={1.15}>
          我的進化歷程
        </T>
        {journey.map(({ creatureId, unlockedAt: at }) => (
          <View key={creatureId} style={styles.journey}>
            <T bold>{creatureById(creatureId).name}</T>
            <T color={COLORS.muted}>{dateOf(at)}</T>
          </View>
        ))}
      </View>
    </Page>
  );
}

function conditionOf(creature: Form, { settings }: GameSnapshot): string {
  if (creature.stage === 0) return "一開始就認識的小夥伴";
  const stars = settings.evolutionThresholds[creature.stage];
  if (creature.from) return `${creatureById(creature.from).name}收集 ${stars} 顆星星後進化`;
  const path = creature.attribute ? `選擇${ATTRIBUTE_NAMES[creature.attribute]}` : "完成進化";
  return `收集 ${stars} 顆星星，進化時${path}`;
}

function Details({ creature, metAt, condition }: { creature: Form; metAt: string; condition: string }) {
  const audio = useAudio();
  const { width, tablet } = useLayout();
  const [show, setShow] = useState<{ action?: ActionId; run: number }>({ run: 0 });
  const [line, setLine] = useState<Line>();
  const signatures = signatureActions(creature);
  const actions: [ActionId, string][] = [
    ...signatures.map((id): [ActionId, string] => [id, SIGNATURE_NAMES[id] ?? "專屬動作"]),
    ...SHOWCASE,
  ];

  useEffect(() => {
    if (!show.action) return;
    const timer = setTimeout(
      () => setShow(({ run }) => ({ run })),
      actionSpec(show.action).durationMs ?? 0,
    );
    return () => clearTimeout(timer);
  }, [show]);

  function talk() {
    const pools = signatures.flatMap((id) => actionSpec(id).lines ?? []);
    const next = pickLine(pools[0] ?? "happy", line?.id);
    setLine(next);
    audio.speak(next, true);
  }

  const facts = [
    ["屬性", creature.attribute ? ATTRIBUTE_NAMES[creature.attribute] : "還沒有屬性"],
    ["階段", creature.stage === 0 ? "幼年期" : `第 ${creature.stage} 次進化`],
    ["怎麼遇見", condition],
    ["遇見日期", dateOf(metAt)],
  ] as const;

  return (
    <View style={styles.details}>
      <View style={styles.showcase}>
        <Creature
          width={Math.min(width * 0.64, tablet ? 380 : 260)}
          attribute={creature.attribute}
          stage={creature.stage}
          action={show.action}
          run={show.run}
        />
      </View>
      <T heading size={1.3}>
        {creature.name}
      </T>
      <T center>{creature.description}</T>
      <T bold live center color={COLORS.star}>
        {line?.text ?? " "}
      </T>
      <View style={styles.actions}>
        {actions.map(([id, name]) => (
          <Button key={id} onPress={() => setShow((s) => ({ action: id, run: s.run + 1 }))}>
            {name}
          </Button>
        ))}
        <Button kind="primary" silent onPress={talk}>
          說話
        </Button>
      </View>
      <View style={styles.facts}>
        {facts.map(([name, value]) => (
          <View key={name} style={styles.fact}>
            <T color={COLORS.muted} style={styles.factName}>
              {name}
            </T>
            <T style={styles.factValue}>{value}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  collection: { flexDirection: "row", gap: GAP },
  stage: { flex: 1, justifyContent: "center", gap: GAP },
  entry: { alignItems: "center", gap: 4, paddingTop: 16, paddingBottom: 8, borderWidth: 4, borderColor: "transparent", borderRadius: 20, backgroundColor: COLORS.panel },
  selected: { borderColor: COLORS.star },
  shadow: { opacity: 0.45, filter: [{ brightness: 0 }] },
  details: { alignItems: "center", gap: 10 },
  showcase: { paddingTop: 24 },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  facts: { alignSelf: "stretch", gap: 8, marginTop: 8 },
  fact: { flexDirection: "row", gap: 16 },
  factName: { width: "24%" },
  factValue: { flex: 1 },
  journey: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.line },
});
