import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import type { ActionId } from "@game/features/creature-system/actions";
import { petNameOf, VISITORS } from "@game/features/creature-system/creatures";
import type { GearId } from "@game/features/creature-system/power";
import { companionsOf, princessById, ROOM_PRINCESSES } from "@game/features/princesses/princesses";
import type { Toy } from "@game/features/room/toys";
import { TRAVEL_MS, VISIT_EVENTS, type VisitEvent } from "@game/features/social-system/visits";
import type { Game } from "@game/features/star-system/useGame";
import { pickLine, type Line } from "@game/engine/dialogue-engine/lines";
import { dateWords, placeWords, type WordPlace } from "@game/features/vocabulary/vocabulary";
import type { Creature as Form, PrincessRecord, RoomTheme } from "@game/shared/types/game";
import { Creature } from "../creature/Creature";
import { useLively } from "../creature/useLively";
import { useStroll, type Area } from "../creature/useStroll";
import { MagicShow, SpellTray } from "../magic/Magic";
import { useMagic } from "../magic/useMagic";
import { VisitScene } from "../home/VisitScene";
import { PrincessFigure } from "../princess/PrincessFigure";
import { usePrincess } from "../princess/usePrincess";
import { COLORS, useLayout } from "../ui/theme";
import { Button, Page, T, useAudio } from "../ui/ui";
import { FindGame } from "./FindGame";
import { RoomBackdrop, type Scenery } from "./RoomBackdrop";
import { ToyLayer } from "./ToyLayer";
import { PetTray } from "../pets/PetTray";
import { RoomPets } from "../pets/RoomPets";
import { usePetPlay } from "../pets/usePetPlay";

interface Props {
  game: Game;
  me: Form;
  worn: readonly GearId[];
  onExit(): void;
  onCloset(): void;
}

const THEMES: [RoomTheme, string][] = [
  ["bedroom", "房間"],
  ["garden", "花園"],
  ["space", "太空"],
];
const FRIEND_SCENERY: Record<string, Scenery> = {
  "visitor-forest": "forest",
  "visitor-water": "sea",
};
const sceneryOf = (friend: Form): Scenery => FRIEND_SCENERY[friend.id] ?? "garden";

/** 每按一次給下一個單字：進房間先教今天的日期，再教這個場景的單字，教完重新打散 */
function useWords(place: WordPlace): () => Line {
  const waiting = useRef<{ place?: WordPlace; words: Line[] }>({ words: [] });
  return () => {
    const deck = waiting.current;
    if (deck.place !== place || deck.words.length === 0) {
      const today = new Date();
      const words = placeWords(place, today);
      waiting.current = { place, words: deck.place ? words : [...dateWords(today), ...words] };
    }
    return waiting.current.words.shift()!;
  };
}

export function RoomScreen({ game, me, worn, onExit, onCloset }: Props) {
  const audio = useAudio();
  const [friend, setFriend] = useState<Form>();
  const scenery = friend ? sceneryOf(friend) : game.snapshot.settings.roomTheme;
  useEffect(() => audio.music(scenery), [audio, scenery]);
  const nextWord = useWords(scenery);
  const [finding, setFinding] = useState(false);
  const places = (
    <View style={styles.choices} accessibilityLabel="要去誰家">
      <Button selected={!friend} onPress={() => setFriend(undefined)} style={styles.place}>
        我的家
      </Button>
      {VISITORS.map((visitor) => (
        <Button
          key={visitor.id}
          selected={friend?.id === visitor.id}
          onPress={() => setFriend(visitor)}
          style={styles.place}
        >
          {`${visitor.name}的家`}
        </Button>
      ))}
    </View>
  );
  return (
    <Page fixed title={`${friend ? friend.name : petNameOf(game.snapshot)}的家`} onExit={onExit}>
      {finding ? (
        <FindGame
          place={scenery}
          me={me}
          worn={worn}
          numberRange={game.snapshot.settings.numberRange}
          onExit={() => setFinding(false)}
          frame={(room, controls) => <RoomFrame room={room} controls={controls} />}
        />
      ) : friend ? (
        <FriendHome key={friend.id} friend={friend} me={me} worn={worn} places={places} nextWord={nextWord} onFind={() => setFinding(true)} />
      ) : (
        <MyRoom game={game} me={me} worn={worn} onCloset={onCloset} places={places} nextWord={nextWord} onFind={() => setFinding(true)} />
      )}
    </Page>
  );
}

/** 直放時按鈕在房間下面，橫放手機時在右邊 */
interface RoomPrincessProps {
  record: PrincessRecord;
  /** 第幾位，決定一開始站哪裡 */
  place: number;
  width: number;
  area: Area;
  roomHeight: number;
  onTalk(line: Line, join?: ActionId): void;
}

/** 我的家裡的一位公主；每位自己走動，點她就說話 */
function RoomPrincess({ record, place, width, area, roomHeight, onTalk }: RoomPrincessProps) {
  const her = usePrincess(record, area, place);
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.creature,
        { width, marginLeft: -width / 2, zIndex: Math.round(FEET + (her.walk.y / roomHeight) * 100) },
        her.walk.style,
      ]}
    >
      <PrincessFigure width={width} princessId={record.princessId} dressId={record.dressId} move={her.move} run={her.run} />
      <Pressable
        style={styles.body}
        accessibilityRole="button"
        accessibilityLabel={`和${princessById(record.princessId)?.name ?? "公主"}玩`}
        pressRetentionOffset={200}
        onPress={() => {
          const { line, join } = her.talk();
          onTalk(line, join);
        }}
      />
    </Animated.View>
  );
}

function RoomFrame({ room, controls }: { room: ReactNode; controls: ReactNode }) {
  const { shortLandscape } = useLayout();
  return (
    <View style={[styles.frame, shortLandscape && styles.frameWide]}>
      <View style={[styles.room, shortLandscape && { flex: 1.7 }]}>{room}</View>
      <View style={[styles.controls, shortLandscape && styles.controlsWide]}>{controls}</View>
    </View>
  );
}

function Bubble({ line, side }: { line?: Line; side?: "flex-start" | "flex-end" }) {
  if (!line) return null;
  return (
    <View pointerEvents="none" style={[styles.bubble, { alignSelf: side ?? "center" }]}>
      <T bold live center size={1.15} color={COLORS.ink}>
        {line.text}
      </T>
    </View>
  );
}

/** 點不同玩具，精靈會有不同反應 */
const LINE_MS = 3500;
/** 站在最前面時，腳底在房間高度的百分之幾 */
const FEET = 95;
const REACTIONS: ActionId[] = ["celebrate", "dance", "smallHop", "hug", "tumble"];

interface RoomProps extends Omit<Props, "onExit"> {
  places: ReactNode;
  nextWord(): Line;
  onFind(): void;
}

function MyRoom({ game, me, worn, places, nextWord, onFind, onCloset }: RoomProps) {
  const audio = useAudio();
  const { room, settings, princesses } = game.snapshot;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [line, setLine] = useState<Line>();
  const [choosing, setChoosing] = useState(false);
  const { behavior, perform } = useLively(me.attribute);
  const magic = useMagic(me.attribute);

  const width = Math.min(size.width, size.height) * 0.48;
  const walk = useStroll(behavior, {
    reach: Math.max(0, (size.width - width * 0.62) / 2),
    // 地板佔房間下方 38%，最遠走到地板的後半段
    rise: size.height * 0.24,
  });

  const ladies = companionsOf(princesses, ROOM_PRINCESSES);
  const herWidth = width * 0.82;
  const herArea = { reach: Math.max(0, (size.width - herWidth * 0.5) / 2), rise: size.height * 0.24 };

  function react(action: ActionId, next: Line) {
    perform(action);
    setLine(next);
    audio.play("tap");
    audio.speak(next, true);
  }

  /** 公主和小寵物說話，小星獸有時跟著一起動 */
  function hear(said: Line, join?: ActionId) {
    if (join) perform(join);
    setLine(said);
    audio.play("tap");
    audio.speak(said, true);
  }
  const petPlay = usePetPlay(hear);

  function play(toy: Toy) {
    const index = room.findIndex((item) => item.toyId === toy.id);
    react(REACTIONS[index % REACTIONS.length]!, { id: `toy-${toy.id}`, text: toy.name });
  }

  useEffect(() => {
    if (!line) return;
    const timer = setTimeout(() => setLine(undefined), LINE_MS);
    return () => clearTimeout(timer);
  }, [line]);

  return (
    <RoomFrame
      room={
        <View
          style={StyleSheet.absoluteFill}
          onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
        >
          <RoomBackdrop scenery={settings.roomTheme} />
          <Pressable
            style={StyleSheet.absoluteFill}
            accessible={false}
            onPress={({ nativeEvent: { locationX, locationY } }) => {
              // 點地板，精靈就走過去
              petPlay.close();
              walk.aim(locationX - size.width / 2, locationY - size.height * 0.96);
              perform("walk");
            }}
          />
          <ToyLayer items={room} onTap={play} onMove={game.moveToy}>
            {width > 0 && (
              <Animated.View
                pointerEvents="box-none"
                style={[
                  styles.creature,
                  { width, marginLeft: -width / 2, zIndex: Math.round(FEET + (walk.y / size.height) * 100) },
                  walk.style,
                ]}
              >
                <Creature width={width} attribute={magic.look} stage={magic.look === me.attribute ? me.stage : 1} action={behavior.action} run={behavior.run} worn={worn} />
                {/* 只有身體可以摸，兩旁空白的地方留給後面的玩具 */}
                <Pressable
                  style={styles.body}
                  accessibilityRole="button"
                  accessibilityLabel={`摸摸${petNameOf(game.snapshot)}`}
                  pressRetentionOffset={200}
                  onPress={() => react("bodyTickle", pickLine("tickle", line?.id))}
                />
              </Animated.View>
            )}
            {width > 0 &&
              ladies.map((record, place) => (
                <RoomPrincess
                  key={record.princessId}
                  record={record}
                  place={place}
                  width={herWidth}
                  area={herArea}
                  roomHeight={size.height}
                  onTalk={hear}
                />
              ))}
            {size.width > 0 && (
              <RoomPets
                pets={game.snapshot.pets}
                room={size}
                playing={petPlay.playing}
                onPat={(record) => {
                  setChoosing(false);
                  petPlay.pat(record);
                }}
              />
            )}
          </ToyLayer>
          <MagicShow showing={magic.showing} />
          <Bubble line={line} />
          {petPlay.playing && <PetTray playing={petPlay.playing} onFeed={petPlay.feed} onPlay={petPlay.play} />}
          {choosing && (
            <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.trayHigh]}>
              <SpellTray
                onCast={(spell) => {
                  setChoosing(false);
                  magic.begin(spell);
                  perform(spell.action);
                  setLine(spell.line);
                  audio.play("addStar");
                  audio.speak(spell.line, true);
                }}
              />
            </View>
          )}
        </View>
      }
      controls={
        <>
          <View style={styles.choices} accessibilityLabel="換背景">
            {THEMES.map(([theme, name]) => (
              <Button
                key={theme}
                selected={settings.roomTheme === theme}
                disabled={game.busy}
                onPress={() => void game.updateSettings({ roomTheme: theme })}
                style={styles.place}
              >
                {name}
              </Button>
            ))}
          </View>
          <View style={styles.choices} accessibilityLabel="一起玩">
            <Button kind="pink" selected={choosing} onPress={() => {
                petPlay.close();
                setChoosing((open) => !open);
              }} style={styles.place}>
              🪄 咒語
            </Button>
            <Button kind="pink" silent onPress={() => react("smallHop", nextWord())} style={styles.place}>
              學英文
            </Button>
            <Button kind="pink" onPress={onFind} style={styles.place}>
              猜猜看
            </Button>
            {ladies.length > 0 && (
              <Button kind="pink" onPress={onCloset} style={styles.place}>
                👗 衣櫥
              </Button>
            )}
          </View>
          {places}
        </>
      }
    />
  );
}

type Speaker = "host" | "visitor";
interface FriendProps {
  friend: Form;
  me: Form;
  worn: readonly GearId[];
  places: ReactNode;
  nextWord(): Line;
  onFind(): void;
}

/** 去朋友家玩：這裡朋友是主人，自己的精靈是客人；由孩子選要一起做什麼 */
function FriendHome({ friend, me, worn, places, nextWord, onFind }: FriendProps) {
  const audio = useAudio();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [playing, setPlaying] = useState<{ event?: VisitEvent; run: number }>({ run: 0 });
  const [speech, setSpeech] = useState<{ who: Speaker; line: Line }>();

  const say = useCallback(
    (who: Speaker, line: Line) => {
      setSpeech({ who, line });
      audio.speak(line, true);
    },
    [audio],
  );

  useEffect(() => {
    audio.play("visitor");
    say("host", pickLine("friendHome"));
    return () => audio.hush();
  }, [audio, say]);

  useEffect(() => {
    const { event } = playing;
    if (!event) return;
    // 已經在場，不需要進場與離場的時間
    const timers = event.lines.map(({ who, pool, atMs }) =>
      setTimeout(() => say(who, pickLine(pool)), Math.max(0, atMs - TRAVEL_MS)),
    );
    timers.push(
      setTimeout(() => {
        setPlaying(({ run }) => ({ run: run + 1 }));
        setSpeech(undefined);
      }, event.durationMs - TRAVEL_MS),
    );
    return () => timers.forEach(clearTimeout);
  }, [playing, say]);

  return (
    <RoomFrame
      room={
        <View
          style={StyleSheet.absoluteFill}
          onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
        >
          <RoomBackdrop scenery={sceneryOf(friend)} />
          <View style={styles.pair}>
            {size.width > 0 && (
              <VisitScene
                key={playing.run}
                width={Math.min(size.width * 0.92, size.height * 1.2)}
                event={playing.event}
                host={{ attribute: friend.attribute }}
                guest={{ attribute: me.attribute, worn }}
                stay
              />
            )}
          </View>
          <Bubble line={speech?.line} side={speech?.who === "host" ? "flex-start" : "flex-end"} />
        </View>
      }
      controls={
        <>
          <T center color={COLORS.muted}>
            選一個，一起玩！
          </T>
          <View style={styles.choices} accessibilityLabel="一起玩什麼">
            {VISIT_EVENTS.map((event) => (
              <Button
                key={event.id}
                selected={playing.event?.id === event.id}
                onPress={() => setPlaying(({ run }) => ({ event, run: run + 1 }))}
              >
                {event.name}
              </Button>
            ))}
            <Button
              kind="pink"
              silent
              onPress={() => {
                // 先停下正在玩的，才不會被其他台詞打斷
                setPlaying(({ run }) => ({ run: run + 1 }));
                audio.play("tap");
                say("host", nextWord());
              }}
            >
              學英文
            </Button>
            <Button kind="pink" onPress={onFind}>
              猜猜看
            </Button>
          </View>
          {places}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, gap: 10, minHeight: 0 },
  frameWide: { flexDirection: "row", gap: 16 },
  room: { flex: 1, minHeight: 0, borderRadius: 28, overflow: "hidden" },
  controls: { gap: 10 },
  controlsWide: { flex: 1, justifyContent: "space-between" },
  choices: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  place: { flexGrow: 1, paddingHorizontal: 8 },
  creature: { position: "absolute", left: "50%", bottom: `${100 - FEET}%` },
  body: { position: "absolute", left: "24%", right: "24%", top: 0, bottom: 0 },
  trayHigh: { bottom: -96 },
  pair: { position: "absolute", left: 0, right: 0, bottom: "5%", alignItems: "center" },
  bubble: { marginTop: 12, marginHorizontal: 12, maxWidth: "90%", paddingHorizontal: 18, paddingVertical: 8, borderRadius: 18, backgroundColor: "#fff" },
});
