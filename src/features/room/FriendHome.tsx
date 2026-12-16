import { useCallback, useEffect, useState } from "react";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import { pickLine, type Line } from "../../engine/dialogue-engine/lines";
import type { Creature } from "../../shared/types/game";
import type { GearId } from "../creature-system/power";
import { VisitScene } from "../social-system/VisitScene";
import { TRAVEL_MS, VISIT_EVENTS, type VisitEvent } from "../social-system/visits";
import { RoomBackdrop, type Scenery } from "./RoomBackdrop";

interface Props {
  friend: Creature;
  scenery: Scenery;
  me: Creature;
  worn: readonly GearId[];
  audio: AudioEngine;
}

type Speaker = "host" | "visitor";

/** 去朋友家玩：這裡朋友是主人，自己的精靈是客人；由孩子選要一起做什麼 */
export function FriendHome({ friend, scenery, me, worn, audio }: Props) {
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
    <>
      <div className="room friend-room">
        <RoomBackdrop scenery={scenery} />
        <p className={`bubble ${speech ? `from-${speech.who}` : "hidden"}`} role="status">
          {speech?.line.text}
        </p>
        <div className="friend-pair" key={playing.run}>
          <VisitScene
            event={playing.event}
            host={{ attribute: friend.attribute }}
            guest={{ attribute: me.attribute, worn }}
            stay
          />
        </div>
      </div>
      <p className="room-tip">選一個，一起玩！</p>
      <div className="room-choices" role="group" aria-label="一起玩什麼">
        {VISIT_EVENTS.map((event) => (
          <button
            key={event.id}
            className="button"
            aria-pressed={playing.event?.id === event.id}
            onClick={() => setPlaying(({ run }) => ({ event, run: run + 1 }))}
          >
            {event.name}
          </button>
        ))}
      </div>
    </>
  );
}
