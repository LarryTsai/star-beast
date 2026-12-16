import { CreatureGear } from "../../components/CreatureGear";
import { GEAR, powerOf } from "../creature-system/power";

/** 精靈的等級與裝備；十格力量條可以跟著數 */
export function PowerSection({ name, collected }: { name: string; collected: number }) {
  const { level, filled, needed, worn, nextGear } = powerOf(collected);
  return (
    <section aria-labelledby="power-title">
      <h2 id="power-title">{name}變強變帥</h2>
      <p>
        第 <strong className="big-number">{level}</strong> 級，再 {needed - filled} 顆升級！
      </p>
      <p className="power-cells" role="img" aria-label={`力量 ${filled}，滿格 ${needed}`}>
        {Array.from({ length: needed }, (_, i) => (
          <span key={i} className={i < filled ? "filled" : ""} />
        ))}
      </p>
      <p>
        {nextGear
          ? `再 ${nextGear.remaining} 顆，就有「${nextGear.gear.name}」！`
          : "裝備都集滿了，超級帥！"}
      </p>
      <ol className="gear-list">
        {GEAR.map((gear) => {
          const owned = worn.includes(gear.id);
          return (
            <li key={gear.id} className={owned ? "" : "locked"}>
              <svg viewBox="-6 -10 252 226" aria-hidden="true">
                <CreatureGear worn={[gear.id]} />
              </svg>
              <strong>{gear.name}</strong>
              <span>{owned ? "穿上了" : `★ ${gear.stars}`}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
