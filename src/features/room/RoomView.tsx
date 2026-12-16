import { useEffect, useState, type CSSProperties } from "react";
import { CreatureFigure } from "../../components/CreatureFigure";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import { pickLine, type Line } from "../../engine/dialogue-engine/lines";
import type { Creature, RoomTheme } from "../../shared/types/game";
import { actionSpec, type ActionId } from "../creature-system/actions";
import { petNameOf, VISITORS } from "../creature-system/creatures";
import type { GearId } from "../creature-system/power";
import type { Game } from "../star-system/useGame";
import { FriendHome } from "./FriendHome";
import { RoomBackdrop, type Scenery } from "./RoomBackdrop";
import { ToyLayer } from "./ToyLayer";
import type { Toy } from "./toys";

interface Props {
  game: Game;
  me: Creature;
  worn: readonly GearId[];
  audio: AudioEngine;
  onExit(): void;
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

export function RoomView({ game, me, worn, audio, onExit }: Props) {
  const [friend, setFriend] = useState<Creature>();
  return (
    <main className="room-page">
      <header>
        <h1>{friend ? `${friend.name}的家` : `${petNameOf(game.snapshot)}的家`}</h1>
        <button className="button" onClick={onExit}>
          回到遊戲
        </button>
      </header>
      {friend ? (
        <FriendHome
          key={friend.id}
          friend={friend}
          scenery={FRIEND_SCENERY[friend.id] ?? "garden"}
          me={me}
          worn={worn}
          audio={audio}
        />
      ) : (
        <MyRoom game={game} me={me} worn={worn} audio={audio} />
      )}
      <nav className="room-places" aria-label="要去誰家">
        <button className="button" aria-pressed={!friend} onClick={() => setFriend(undefined)}>
          我的家
        </button>
        {VISITORS.map((visitor) => (
          <button
            key={visitor.id}
            className="button"
            aria-pressed={friend?.id === visitor.id}
            onClick={() => setFriend(visitor)}
          >
            {visitor.name}的家
          </button>
        ))}
      </nav>
    </main>
  );
}

/** 點不同玩具，精靈會有不同反應 */
const REACTIONS: ActionId[] = ["celebrate", "dance", "smallHop", "hug", "tumble"];

function MyRoom({ game, me, worn, audio }: Omit<Props, "onExit">) {
  const { room, settings } = game.snapshot;
  const [act, setAct] = useState<{ action?: ActionId; run: number }>({ run: 0 });
  const [line, setLine] = useState<Line>();

  function react(action: ActionId, next: Line) {
    setAct(({ run }) => ({ action, run: run + 1 }));
    setLine(next);
    audio.play("tap");
    audio.speak(next, true);
  }

  function play(toy: Toy) {
    const index = room.findIndex((item) => item.toyId === toy.id);
    react(REACTIONS[index % REACTIONS.length]!, { id: `toy-${toy.id}`, text: toy.name });
  }

  const duration = act.action ? (actionSpec(act.action).durationMs ?? 0) : 0;
  // 動作播完回到休息，才會繼續呼吸和搖尾巴
  useEffect(() => {
    if (!act.action) return;
    const timer = setTimeout(() => setAct(({ run }) => ({ run })), duration);
    return () => clearTimeout(timer);
  }, [act, duration]);

  return (
    <>
      <div className="room">
        <RoomBackdrop scenery={settings.roomTheme} />
        <p className={`bubble ${line ? "" : "hidden"}`} role="status">
          {line?.text}
        </p>
        <button
          className="room-creature"
          aria-label={`摸摸${petNameOf(game.snapshot)}`}
          style={{ "--duration": `${duration}ms` } as CSSProperties}
          onClick={() => react("bodyTickle", pickLine("tickle", line?.id))}
        >
          <CreatureFigure attribute={me.attribute} action={act.action} run={act.run} worn={worn} />
        </button>
        <ToyLayer items={room} onTap={play} onMove={game.moveToy} />
      </div>
      <p className="room-tip">
        {room.length > 0 ? "拖一拖玩具，布置自己的家！" : "收集星星打開禮物，玩具就會出現在這裡！"}
      </p>
      <div className="room-choices" role="group" aria-label="換背景">
        {THEMES.map(([theme, name]) => (
          <button
            key={theme}
            className="button"
            aria-pressed={settings.roomTheme === theme}
            disabled={game.busy}
            onClick={() => void game.updateSettings({ roomTheme: theme })}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}
