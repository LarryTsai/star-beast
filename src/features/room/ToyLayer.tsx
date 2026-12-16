import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { RoomItem } from "../../shared/types/game";
import { ToyFigure } from "./ToyFigure";
import { insideRoom, toyById, type Toy } from "./toys";
import "./room.css";

interface Props {
  items: RoomItem[];
  /** 省略時只擺著看，不能互動 */
  onTap?(toy: Toy): void;
  onMove?(toyId: string, x: number, y: number): Promise<void>;
}

interface Drag {
  toyId: string;
  x: number;
  y: number;
}

/** 手指移動超過這個距離才算拖曳，否則是點一下 */
const DRAG_PX = 8;

export function ToyLayer({ items, onTap, onMove }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  const start = useRef<{ pointerId: number; x: number; y: number; item: RoomItem; moved: boolean }>(
    undefined,
  );
  const [drag, setDrag] = useState<Drag>();
  const [tapped, setTapped] = useState<{ toyId: string; run: number }>();

  function tap(toy: Toy) {
    setTapped((last) => ({ toyId: toy.id, run: (last?.run ?? 0) + 1 }));
    onTap?.(toy);
  }

  function grab(event: PointerEvent, item: RoomItem) {
    // 一次只拖一個，第二根手指不影響
    if (start.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { pointerId, clientX: x, clientY: y } = event;
    start.current = { pointerId, x, y, item, moved: false };
  }

  function move(event: PointerEvent) {
    const from = start.current;
    if (from?.pointerId !== event.pointerId) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (!from.moved && Math.hypot(dx, dy) < DRAG_PX) return;
    from.moved = true;
    const box = layer.current!.getBoundingClientRect();
    setDrag({
      toyId: from.item.toyId,
      ...insideRoom(from.item.x + (dx / box.width) * 100, from.item.y + (dy / box.height) * 100),
    });
  }

  async function drop(event: PointerEvent, toy: Toy) {
    const from = start.current;
    if (from?.pointerId !== event.pointerId) return;
    start.current = undefined;
    if (!from.moved) tap(toy);
    else if (drag) await onMove?.(drag.toyId, drag.x, drag.y);
    // 存好後才改用資料庫的位置，避免玩具先跳回原位
    if (!start.current) setDrag(undefined);
  }

  function cancel(event: PointerEvent) {
    if (start.current?.pointerId !== event.pointerId) return;
    start.current = undefined;
    setDrag(undefined);
  }

  function nudge(event: KeyboardEvent, item: RoomItem, toy: Toy) {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-5, 0],
      ArrowRight: [5, 0],
      ArrowUp: [0, -5],
      ArrowDown: [0, 5],
    };
    const step = steps[event.key];
    if (step) {
      const { x, y } = insideRoom(item.x + step[0], item.y + step[1]);
      void onMove?.(item.toyId, x, y);
    } else if (event.key === "Enter" || event.key === " ") {
      tap(toy);
    } else {
      return;
    }
    event.preventDefault();
  }

  return (
    <div ref={layer} className="toy-layer" aria-hidden={onTap ? undefined : true}>
      {items.map((item) => {
        const toy = toyById(item.toyId);
        if (!toy) return null;
        const dragging = drag?.toyId === item.toyId;
        const { x, y } = dragging ? drag : item;
        const style: CSSProperties = {
          left: `${x}%`,
          top: `${y}%`,
          width: `${toy.size}cqmin`,
          zIndex: dragging ? 200 : Math.round(y),
        };
        const bouncing = tapped?.toyId === toy.id;
        const figure = (
          <span key={bouncing ? tapped.run : 0} className={bouncing ? "toy-bounce" : undefined}>
            <ToyFigure toyId={toy.id} />
          </span>
        );
        if (!onTap) {
          return (
            <div key={toy.id} className="toy" style={style}>
              {figure}
            </div>
          );
        }
        return (
          <button
            key={toy.id}
            className={`toy movable ${dragging ? "dragging" : ""}`}
            style={style}
            aria-label={`${toy.name}，可以拖動`}
            onPointerDown={(event) => grab(event, item)}
            onPointerMove={move}
            onPointerUp={(event) => void drop(event, toy)}
            onPointerCancel={cancel}
            onKeyDown={(event) => nudge(event, item, toy)}
          >
            {figure}
          </button>
        );
      })}
    </div>
  );
}
