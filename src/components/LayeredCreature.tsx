import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { actionSpec, type ActionId } from "../features/creature-system/actions";
import type { CreatureArt, LayerName } from "./creatureArt";
import "./layered-creature.css";

interface Props {
  art: CreatureArt;
  action?: ActionId;
  gear: ReactNode;
  run: number;
}

const FACES = ["faceBlink", "faceLaugh", "faceSurprised", "faceThinking", "faceYawn"] as const;

/** 表情圖的眼睛和嘴巴是同一張；undefined 為頭部原圖的睜眼微笑 */
function faceOf(action: ActionId | undefined): (typeof FACES)[number] | undefined {
  if (!action) return undefined;
  const { eyes, mouth } = actionSpec(action);
  if (mouth === "flat") return "faceThinking";
  if (eyes === "closed") return mouth === "open" ? "faceYawn" : "faceBlink";
  if (eyes === "wide") return "faceSurprised";
  if (mouth === "open") return "faceLaugh";
  return eyes === "happy" ? "faceBlink" : undefined;
}

export function LayeredCreature({ art, action, run, gear }: Props) {
  const root = useRef<SVGGElement>(null);
  const glowId = useId();
  const face = faceOf(action);

  // 同一動作連續觸發時從頭播放；不重建圖片，避免閃爍
  useLayoutEffect(() => {
    for (const animation of root.current!.getAnimations({ subtree: true })) {
      const swaying = (animation as CSSAnimation).animationName.startsWith("sway");
      // pending 是剛換上的新動作，本來就從頭開始
      if (!swaying && !animation.pending) animation.currentTime = 0;
    }
  }, [run]);

  const image = (name: LayerName, className?: string) => {
    const { x, y, w, h } = art.layers[name];
    return <image className={className} href={art.urlOf(name)} x={x} y={y} width={w} height={h} />;
  };

  /** 外層是持續的輕微擺動，內層疊加動作，兩者互不打斷 */
  const joint = (name: string, pivotOf: LayerName, children: ReactNode) => {
    const [x, y] = art.layers[pivotOf].pivot;
    const style = { transformOrigin: `${x}px ${y}px` };
    return (
      <g className={`sway-${name}`} style={style}>
        <g className={`moves ${name}`} style={style}>
          {children}
        </g>
      </g>
    );
  };

  return (
    <g ref={root} className={`puppet layered ${action ? `act-${action}` : "resting"}`}>
      <g className="whole">
        {gear}
        {/* 畫布座標換算到 240×220，腳底對齊陰影 */}
        <g transform="translate(38 17.8) scale(0.15)">
          {joint(
            "l-breath",
            "body",
            <>
              {joint("l-tail", "tail", <>{image("tail")}{joint("l-tail-star", "tailStar", image("tailStar"))}</>)}
              {joint("l-arm-left", "armL", image("armL"))}
              {joint("l-arm-right", "armR", image("armR"))}
              {image("body")}
              <radialGradient id={glowId}>
                <stop offset="0" stopColor="#fff3a8" stopOpacity="0.8" />
                <stop offset="0.5" stopColor="#ffd84d" stopOpacity="0.4" />
                <stop offset="1" stopColor="#ffd84d" stopOpacity="0" />
              </radialGradient>
              <circle
                className="l-glow"
                cx={art.layers.bellyStar.pivot[0]}
                cy={art.layers.bellyStar.pivot[1]}
                r="144"
                fill={`url(#${glowId})`}
              />
              {image("bellyStar")}
              {joint(
                "l-head",
                "head",
                <>
                  {joint("l-ear-left", "earL", image("earL"))}
                  {joint("l-ear-right", "earR", image("earR"))}
                  {image("head")}
                  {FACES.map((name) => (
                    <g
                      key={name}
                      className={`l-face ${name === face ? "shown" : ""} ${!face && name === "faceBlink" ? "blinking" : ""}`}
                    >
                      {image(name)}
                    </g>
                  ))}
                  {image("crown")}
                </>,
              )}
            </>,
          )}
        </g>
      </g>
    </g>
  );
}
