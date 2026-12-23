import { StyleSheet, View } from "react-native";
import { creatureById, CREATURES, VISITORS } from "@game/features/creature-system/creatures";
import { PRINCESSES } from "@game/features/princesses/princesses";
import { festivalCalendar, FESTIVAL_NAMES, type FestivalDates } from "@game/features/season/calendar";
import type { SeasonId } from "@game/features/season/seasons";
import { starsCollected } from "@game/features/star-collection/collection";
import type { GameSnapshot } from "@game/storage/repositories/gameRepository";
import { HEADS } from "../princess/princessArt";
import { seasonArtOf } from "../season/seasonArt";
import { COLORS } from "../ui/theme";
import { T } from "../ui/ui";
import { Section } from "./controls";

const GUESTS: Record<SeasonId, string> = { christmas: "🎅 聖誕老公公", halloween: "🧙 小女巫", lunarNewYear: "🦁 小舞獅" };
const dateText = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`;

/** 節日期間孩子會看到的東西 */
function whatHappens({ festival, dressUp }: FestivalDates, snapshot: GameSnapshot): string[] {
  const { seasonsEnabled, socialEventsEnabled } = snapshot.settings;
  const things = ["猜猜看和學英文多了節日單字"];
  if (!dressUp) return [...things, "首頁播節日音樂"];
  const art = seasonArtOf(dressUp);
  if (art.home || art.outfit)
    things.push(
      seasonsEnabled
        ? `小星獸換上節日裝扮${art.home ? "，首頁換成節日背景" : ""}，播節日音樂`
        : "節日裝扮和背景（家長設定已關閉）",
    );
  if (art.bedroom && seasonsEnabled) things.push("「我的家」的房間掛上節日裝飾");
  if (art.guest)
    things.push(
      socialEventsEnabled
        ? `${GUESTS[dressUp]}會來玩，首頁也有按鈕可以隨時叫來`
        : `${GUESTS[dressUp]}（「其他精靈會來串門子」已關閉，不會出現）`,
    );
  if (festival === "christmas" && seasonsEnabled) things.push("首頁會下雪");
  if (festival === "lunarNewYear" && seasonsEnabled && art.guest) things.push("首頁飄著梅花花瓣");
  return things;
}

/** 家長看得到遊戲裡有哪些節日活動和角色，以及孩子現在走到哪裡 */
export function ContentSection({ snapshot }: { snapshot: GameSnapshot }) {
  const today = new Date();
  const collected = starsCollected(snapshot.transactions);
  const met = new Set([...snapshot.unlocked.map((u) => u.creatureId), snapshot.profile.currentCreatureId]);
  return (
    <>
      <Section title="節日活動">
        <T color={COLORS.muted}>日期依手機的日期自動開始和結束，不用另外設定。</T>
        {festivalCalendar(today).map((dates) => (
          <View key={dates.festival} style={[styles.card, dates.now && styles.now]}>
            <View style={styles.head}>
              <T bold size={1.1} style={styles.grow}>
                {FESTIVAL_NAMES[dates.festival]}
              </T>
              <T bold color={dates.now ? COLORS.ink : COLORS.muted} style={dates.now && styles.badge}>
                {dates.now ? "進行中" : `${dateText(dates.from)}–${dateText(dates.to)}`}
              </T>
            </View>
            {dates.now && <T size={0.9} color={COLORS.muted}>{`到 ${dateText(dates.to)} 為止`}</T>}
            {whatHappens(dates, snapshot).map((thing) => (
              <T key={thing} size={0.95}>{`・${thing}`}</T>
            ))}
          </View>
        ))}
      </Section>
      <Section title="精靈">
        {CREATURES.map((creature) => (
          <Item
            key={creature.id}
            name={creature.name}
            note={
              creature.stage === 0
                ? creature.description
                : creature.from
                  ? `${creatureById(creature.from).name}第 ${creature.stage} 次進化會變成牠，${creature.description}`
                  : `第 ${creature.stage} 次進化可以選，${creature.description}`
            }
            status={creature.id === snapshot.profile.currentCreatureId ? "現在的樣子" : met.has(creature.id) ? "變過了" : "還沒變過"}
            done={met.has(creature.id)}
          />
        ))}
      </Section>
      <Section title="來玩的朋友">
        {VISITORS.map((visitor) => (
          <Item
            key={visitor.id}
            name={visitor.name}
            note={`${visitor.description}；孩子一陣子沒碰手機時偶爾來玩，睡前和晚上不會來`}
            status={snapshot.settings.socialEventsEnabled ? "會來" : "已關閉"}
            done={snapshot.settings.socialEventsEnabled}
          />
        ))}
        {(Object.keys(GUESTS) as SeasonId[])
          .filter((id) => seasonArtOf(id).guest)
          .map((id) => (
            <Item key={id} name={GUESTS[id]} note={`只在${FESTIVAL_NAMES[id]}期間來玩`} status="節日限定" done={false} />
          ))}
      </Section>
      <Section title="公主">
        <T color={COLORS.muted}>累計星星到了，公主就會來敲門，一天最多來一位。</T>
        {PRINCESSES.map((princess) => {
          const came = snapshot.princesses.some((r) => r.princessId === princess.id);
          const left = princess.stars - collected;
          return (
            <Item
              key={princess.id}
              name={princess.name}
              note={HEADS[princess.id] ? `累計 ${princess.stars} 顆星星` : `累計 ${princess.stars} 顆星星（圖還在畫）`}
              status={came ? "已經來了" : left > 0 ? `還差 ${left} 顆` : "快來了"}
              done={came}
            />
          );
        })}
      </Section>
    </>
  );
}

function Item({ name, note, status, done }: { name: string; note: string; status: string; done: boolean }) {
  return (
    <View style={styles.item}>
      <View style={styles.grow}>
        <T bold>{name}</T>
        <T size={0.9} color={COLORS.muted}>
          {note}
        </T>
      </View>
      <T bold size={0.95} color={done ? COLORS.ink : COLORS.muted} style={[styles.status, done && styles.badge]}>
        {status}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  card: { gap: 4, padding: 12, borderRadius: 16, backgroundColor: COLORS.nightDeep },
  now: { borderWidth: 2, borderColor: "#ffd34d" },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, backgroundColor: "#ffd34d", overflow: "hidden" },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingRight: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  status: { flexShrink: 0 },
});
