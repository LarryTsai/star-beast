import { useEffect, useRef, useState } from "react";
import { Stepper } from "../parent-settings/SettingsSections";
import type { Game } from "../star-system/useGame";
import type { Gift } from "../../shared/types/game";
import { starsCollected } from "./collection";

const STARS = { min: 5, max: 1000, step: 5 };
const MAX_GIFTS = 12;

export function GiftSettings({ game }: { game: Game }) {
  const { gifts } = game.snapshot.settings;
  const collected = starsCollected(game.snapshot.transactions);
  const save = (next: Gift[]) => void game.updateSettings({ gifts: next });
  const change = (id: string, patch: Partial<Gift>) =>
    save(gifts.map((g) => (g.id === id ? { ...g, ...patch } : g)));

  function add() {
    const most = Math.max(0, ...gifts.map((g) => g.stars));
    const stars = Math.min(STARS.max, most + 50);
    save([...gifts, { id: crypto.randomUUID(), name: "新的禮物", stars }]);
  }

  return (
    <section aria-labelledby="gift-settings-title">
      <h2 id="gift-settings-title">爸爸媽媽的禮物</h2>
      <p>一共收集過 {collected} 顆。這裡是你要送給孩子的真實禮物，和遊戲裡打開的玩具分開。扣星星不會讓進度倒退，送出禮物也不會扣星星。</p>
      <ul className="gift-settings">
        {gifts.map((gift) => {
          const missing = gift.stars - collected;
          return (
            <li key={gift.id}>
              <NameField value={gift.name} onCommit={(name) => change(gift.id, { name })} />
              <Stepper
                label={`「${gift.name}」需要`}
                note={gift.givenAt ? "已送出" : missing > 0 ? `還差 ${missing} 顆` : "已達標，等你送出"}
                value={gift.stars}
                {...STARS}
                disabled={game.busy || gift.givenAt !== undefined}
                onChange={(stars) => change(gift.id, { stars })}
              />
              <div className="gift-actions">
                {gift.givenAt ? (
                  <button
                    className="button"
                    disabled={game.busy}
                    onClick={() => change(gift.id, { givenAt: undefined })}
                  >
                    改為未送出
                  </button>
                ) : (
                  <button
                    className="button primary"
                    disabled={game.busy || missing > 0}
                    onClick={() => change(gift.id, { givenAt: new Date().toISOString() })}
                  >
                    標為已送出
                  </button>
                )}
                <button
                  className="button"
                  aria-label={`刪除「${gift.name}」`}
                  disabled={game.busy}
                  onClick={() => save(gifts.filter((g) => g.id !== gift.id))}
                >
                  刪除
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <button className="button" disabled={game.busy || gifts.length >= MAX_GIFTS} onClick={add}>
        新增禮物
      </button>
    </section>
  );
}

function NameField({ value, onCommit }: { value: string; onCommit(value: string): void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    const name = draft.trim();
    if (name && name !== value) onCommit(name);
    else setDraft(value);
  };
  // iOS 點按鈕離開頁面時不一定觸發 blur，卸載前補存
  const latest = useRef(commit);
  latest.current = commit;
  useEffect(() => () => latest.current(), []);

  return (
    <input
      aria-label="禮物名稱"
      value={draft}
      maxLength={20}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
    />
  );
}
