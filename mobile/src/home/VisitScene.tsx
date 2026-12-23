import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { css } from "react-native-reanimated";
import type { ActionId } from "@game/features/creature-system/actions";
import type { GearId } from "@game/features/creature-system/power";
import { TRAVEL_MS, type VisitEvent } from "@game/features/social-system/visits";
import type { CreatureAttribute } from "@game/shared/types/game";
import { Creature } from "../creature/Creature";
import { useStill } from "../motion";
import { SeasonGuest } from "../season/SeasonGuest";
import { useSeason } from "../season/seasonArt";
import { COLORS } from "../ui/theme";
import { useAudio } from "../ui/ui";

interface Guest {
  attribute?: CreatureAttribute;
  stage?: number;
  worn?: readonly GearId[];
}

interface Props {
  /** 兩隻精靈合起來的寬度 */
  width: number;
  /** 省略時兩隻都在休息 */
  event?: VisitEvent;
  host: Guest;
  guest: Guest;
  /** 客人已經在場，不播進場與離場 */
  stay?: boolean;
  /** 節日客人，例如聖誕老公公 */
  special?: boolean;
}

const still = [{ translateX: "0%" }, { scale: 1 }] as const;
const MAKE_ROOM = css.keyframes({
  "0%": { transform: [{ translateX: "50%" }, { scale: 1.5 }] },
  "16%": { transform: [...still] },
  "84%": { transform: [...still] },
  "100%": { transform: [{ translateX: "50%" }, { scale: 1.5 }] },
});
const COME_AND_GO = css.keyframes({
  "0%": { transform: [{ translateX: "160%" }] },
  "14%": { transform: [{ translateX: "0%" }] },
  "84%": { transform: [{ translateX: "0%" }] },
  "100%": { transform: [{ translateX: "160%" }] },
});
const toss = (x: number, y: number) => ({ transform: [{ translateX: x }, { translateY: y }] });
const TOSS = css.keyframes({
  "0%": toss(76, 0),
  "25%": toss(38, -46),
  "50%": toss(0, -60),
  "75%": toss(-38, -46),
  "100%": toss(-76, 0),
});
const give = (x: number, y: number, scale: number, rotate: number, opacity = 1) => ({
  opacity,
  transform: [{ translateX: x }, { translateY: y }, { scale }, { rotate: `${rotate}deg` }],
});
const GIVE = css.keyframes({
  "0%": give(70, 0, 1, 0),
  "20%": give(70, 0, 1, 0),
  "50%": give(0, -60, 1.5, 180),
  "80%": give(-80, 0, 1, 360),
  "100%": give(-80, 10, 0.2, 360, 0),
});

export function VisitScene({ width, event, host, guest, stay, special }: Props) {
  // 有精靈來家裡玩時換成串門子的音樂；去朋友家時由朋友家的場景決定
  const audio = useAudio();
  useEffect(() => (stay ? undefined : audio.music("visit")), [audio, stay]);
  const season = useSeason();
  const seasonGuest = special ? season?.guest : undefined;
  const calm = useStill();
  const half = width / 2;
  const travel = stay ? 0 : TRAVEL_MS;
  const moving = !calm && event !== undefined;
  const walk = (animationName: typeof COME_AND_GO) =>
    moving && !stay
      ? { animationName, animationDuration: event.durationMs, animationTimingFunction: "ease-in-out" as const, animationFillMode: "both" as const }
      : undefined;
  const actor = ({ attribute, stage, worn }: Guest, action?: ActionId) => (
    <Creature width={half} attribute={attribute} stage={stage} worn={worn} action={action} repeat={{ delayMs: travel }} />
  );

  return (
    <View style={[styles.pair, { width }]} pointerEvents="none">
      <Animated.View style={[styles.host, walk(MAKE_ROOM)]}>{actor(host, event?.hostAction)}</Animated.View>
      <Animated.View style={walk(COME_AND_GO)}>
        {seasonGuest ? (
          <SeasonGuest width={half} art={seasonGuest} action={event?.visitorAction} repeat={{ delayMs: travel }} />
        ) : (
          actor(guest, event?.visitorAction)
        )}
      </Animated.View>
      {moving && event.prop === "ball" && (
        <Animated.View
          style={[
            styles.prop,
            styles.ball,
            {
              animationName: TOSS,
              animationDuration: 1800,
              animationDelay: travel,
              animationTimingFunction: "linear",
              animationIterationCount: "infinite",
              animationDirection: "alternate",
              animationFillMode: "both",
            },
          ]}
        />
      )}
      {moving && (event.prop === "present" || event.prop === "redEnvelope") && (
        <Animated.Text
          style={[
            styles.prop,
            styles.present,
            {
              animationName: GIVE,
              animationDuration: event.durationMs * 0.6,
              animationDelay: travel,
              animationTimingFunction: "ease-in-out",
              animationFillMode: "both",
            },
          ]}
        >
          {event.prop === "redEnvelope" ? "🧧" : "🎁"}
        </Animated.Text>
      )}
      {moving && event.prop === "star" && (
        <Animated.Text
          style={[
            styles.prop,
            styles.star,
            {
              animationName: GIVE,
              animationDuration: event.durationMs * 0.6,
              animationDelay: travel,
              animationTimingFunction: "ease-in-out",
              animationFillMode: "both",
            },
          ]}
        >
          ★
        </Animated.Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: "row", alignItems: "flex-end", overflow: "visible" },
  host: { transformOrigin: "50% 100%" },
  prop: { position: "absolute", left: "50%", bottom: "42%", width: 40, marginLeft: -20 },
  ball: { height: 34, width: 34, marginLeft: -17, borderRadius: 17, borderWidth: 5, borderColor: "#ffc2d4", backgroundColor: "#ff7fa6" },
  star: { color: COLORS.star, fontSize: 38, lineHeight: 44, textAlign: "center" },
  present: { fontSize: 34, lineHeight: 42, textAlign: "center" },
});
