import type { RoomItem } from "../../shared/types/game";
import { ToyFigure } from "../room/ToyFigure";
import { nextToy, TOYS } from "../room/toys";
import { GiftBox } from "./GiftBox";

/** 全部玩具一覽：打開的看得到，可以開的顯示禮物盒，其他只有影子 */
export function ToyShelf({ collected, room }: { collected: number; room: RoomItem[] }) {
  const next = nextToy(collected);
  return (
    <section aria-labelledby="toys-title">
      <h2 id="toys-title">我的玩具</h2>
      <p>
        {next ? (
          <>
            再 <strong className="big-number">{next.remaining}</strong> 顆，就有新的禮物盒！
          </>
        ) : (
          "禮物盒都收集到了，好厲害！"
        )}
      </p>
      <ol className="toy-shelf">
        {TOYS.map((toy, rank) => {
          const opened = room.some((item) => item.toyId === toy.id);
          const waiting = !opened && toy.stars <= collected;
          return (
            <li key={toy.id} className={opened || waiting ? "" : "locked"}>
              {waiting ? <GiftBox rank={rank} state="ready" /> : <ToyFigure toyId={toy.id} />}
              <span>{opened ? toy.name : waiting ? "可以打開" : `★ ${toy.stars}`}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
