import { useState, type CSSProperties } from "react";
import { CreatureFigure } from "../../components/CreatureFigure";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import { pickLine, type Line } from "../../engine/dialogue-engine/lines";
import type { Creature } from "../../shared/types/game";
import type { GameSnapshot } from "../../storage/repositories/gameRepository";
import { actionSpec, signatureActions, type ActionId } from "../creature-system/actions";
import { ATTRIBUTE_NAMES, creatureById, CREATURES } from "../creature-system/creatures";
import "./encyclopedia.css";

interface Props {
  snapshot: GameSnapshot;
  audio: AudioEngine;
  onExit(): void;
}

/** 每隻精靈都能展示的動作，再加上自己的專屬動作 */
const SHOWCASE: [ActionId, string][] = [
  ["dance", "跳舞"],
  ["chaseTail", "追尾巴"],
  ["hug", "抱抱"],
];
const SIGNATURE_NAMES: Partial<Record<ActionId, string>> = { zap: "閃電衝刺", glow: "發光飄浮" };

const dateFormat = new Intl.DateTimeFormat("zh-TW", { dateStyle: "long" });

export function Encyclopedia({ snapshot, audio, onExit }: Props) {
  const [selected, setSelected] = useState(snapshot.profile.currentCreatureId);
  const unlockedAt = new Map(snapshot.unlocked.map((u) => [u.creatureId, u.unlockedAt]));
  const creature = creatureById(selected);
  const journey = [...snapshot.unlocked].sort((a, b) => a.unlockedAt.localeCompare(b.unlockedAt));

  return (
    <main className="encyclopedia">
      <header>
        <h1>精靈圖鑑</h1>
        <button className="button" onClick={onExit}>
          回到遊戲
        </button>
      </header>

      <div className="collection" role="group" aria-label="所有精靈">
        {CREATURES.map((c) => {
          const known = unlockedAt.has(c.id);
          return (
            <button
              key={c.id}
              className={known ? "entry" : "entry locked"}
              aria-pressed={c.id === selected}
              onClick={() => setSelected(c.id)}
            >
              <Figure creature={c} />
              <strong>{known ? c.name : "？？？"}</strong>
            </button>
          );
        })}
      </div>

      {unlockedAt.has(creature.id) ? (
        <Details
          key={creature.id}
          creature={creature}
          unlockedAt={unlockedAt.get(creature.id)!}
          condition={conditionOf(creature, snapshot)}
          audio={audio}
        />
      ) : (
        <section className="details">
          <h2>還沒遇見的精靈</h2>
          <p>{conditionOf(creature, snapshot)}</p>
          <p>給精靈更多星星，就有機會遇見牠！</p>
        </section>
      )}

      <section aria-labelledby="journey-title">
        <h2 id="journey-title">我的進化歷程</h2>
        <ol className="journey">
          {journey.map(({ creatureId, unlockedAt: at }) => (
            <li key={creatureId}>
              <strong>{creatureById(creatureId).name}</strong>
              <time dateTime={at}>{dateFormat.format(new Date(at))}</time>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}

function conditionOf(creature: Creature, { settings }: GameSnapshot): string {
  if (creature.stage === 0) return "一開始就認識的小夥伴";
  const path = creature.attribute ? `選擇${ATTRIBUTE_NAMES[creature.attribute]}` : "完成進化";
  return `收集 ${settings.evolutionThresholds[creature.stage]} 顆星星，進化時${path}`;
}

interface DetailsProps {
  creature: Creature;
  unlockedAt: string;
  condition: string;
  audio: AudioEngine;
}

function Details({ creature, unlockedAt, condition, audio }: DetailsProps) {
  const [show, setShow] = useState<{ action?: ActionId; run: number }>({ run: 0 });
  const [line, setLine] = useState<Line>();
  const signatures = signatureActions(creature);
  const actions: [ActionId, string][] = [
    ...signatures.map((id): [ActionId, string] => [id, SIGNATURE_NAMES[id] ?? "專屬動作"]),
    ...SHOWCASE,
  ];

  function talk() {
    const pools = signatures.flatMap((id) => actionSpec(id).lines ?? []);
    const next = pickLine(pools[0] ?? "happy", line?.id);
    setLine(next);
    audio.speak(next, true);
  }

  return (
    <section className="details" aria-label={creature.name}>
      <div className="showcase">
        <Figure
          creature={creature}
          action={show.action}
          run={show.run}
          onDone={(run) => setShow((s) => (s.run === run ? { run: s.run } : s))}
        />
      </div>
      <h2>{creature.name}</h2>
      <p>{creature.description}</p>
      <p className="quote" role="status">
        {line?.text}
      </p>
      <div className="showcase-actions">
        {actions.map(([id, name]) => (
          <button
            key={id}
            className="button"
            onClick={() => setShow((s) => ({ action: id, run: s.run + 1 }))}
          >
            {name}
          </button>
        ))}
        <button className="button primary" onClick={talk}>
          說話
        </button>
      </div>
      <dl>
        <dt>屬性</dt>
        <dd>{creature.attribute ? ATTRIBUTE_NAMES[creature.attribute] : "還沒有屬性"}</dd>
        <dt>階段</dt>
        <dd>{creature.stage === 0 ? "幼年期" : `第 ${creature.stage} 次進化`}</dd>
        <dt>怎麼遇見</dt>
        <dd>{condition}</dd>
        <dt>遇見日期</dt>
        <dd>{dateFormat.format(new Date(unlockedAt))}</dd>
      </dl>
    </section>
  );
}

interface FigureProps {
  creature: Creature;
  action?: ActionId;
  run?: number;
  onDone?(run: number): void;
}

function Figure({ creature, action, run = 0, onDone }: FigureProps) {
  const duration = (action && actionSpec(action).durationMs) || 0;
  return (
    <div
      className="figure"
      style={{ "--duration": `${duration}ms` } as CSSProperties}
      onAnimationEnd={(event) => {
        if ((event.target as Element).classList.contains("whole")) onDone?.(run);
      }}
    >
      <CreatureFigure attribute={creature.attribute} action={action} run={run} />
    </div>
  );
}
