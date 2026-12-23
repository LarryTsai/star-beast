import { useState } from "react";
import { Dialog } from "../../components/Dialog";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import type { StarTransaction } from "../../shared/types/game";
import { creatureById, petNameOf } from "../creature-system/creatures";
import { findUndoable, reversedIds } from "../star-system/starRules";
import type { Game } from "../star-system/useGame";
import { GiftSettings } from "../star-collection/GiftSettings";
import type { CloudState, CloudSync } from "../../cloud/cloudSync";
import { AccountSection } from "./AccountSection";
import { DataSection } from "./DataSection";
import { ExperienceSettings, NumberRangeSettings, RuleSettings } from "./SettingsSections";

interface Props {
  game: Game;
  audio: AudioEngine;
  cloud: CloudSync;
  cloudState: CloudState;
  onExit(): void;
}

const timeFormat = new Intl.DateTimeFormat("zh-TW", { dateStyle: "short", timeStyle: "short" });
const signed = (n: number) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);

function describe(t: StarTransaction) {
  if (t.type === "UNDO") return "復原";
  return t.actor === "CHILD" ? "孩子加星" : t.type === "ADD" ? "家長加星" : "家長扣星";
}

export function ParentPanel({ game, audio, cloud, cloudState, onExit }: Props) {
  const { snapshot, busy } = game;
  const [reason, setReason] = useState("");
  const [deduction, setDeduction] = useState<number>();
  const [resetting, setResetting] = useState(false);
  const form = creatureById(snapshot.profile.currentCreatureId);
  const petName = petNameOf(snapshot);
  const undoable = findUndoable(snapshot.transactions);
  const reversed = reversedIds(snapshot.transactions);

  function change(amount: number) {
    setReason("");
    void game.changeStars({ amount, actor: "PARENT", reason });
  }

  return (
    <main className="parent-panel">
      <header>
        <h1>家長模式</h1>
        <button className="button" onClick={onExit}>
          回到遊戲
        </button>
      </header>

      <section aria-labelledby="adjust-title">
        <h2 id="adjust-title">調整星星</h2>
        <p className="balance">目前 {snapshot.stars} 顆</p>
        <label className="field">
          原因（選填）
          <input
            value={reason}
            maxLength={40}
            placeholder="例如：自己收好玩具"
            onChange={(event) => setReason(event.target.value)}
          />
        </label>
        <div className="amounts">
          {[1, 2, 3].map((n) => (
            <button key={n} className="button primary" disabled={busy} onClick={() => change(n)}>
              +{n}
            </button>
          ))}
          {[1, 2].map((n) => (
            <button
              key={-n}
              className="button"
              disabled={busy || snapshot.stars === 0}
              onClick={() => setDeduction(n)}
            >
              −{n}
            </button>
          ))}
        </div>
      </section>

      <GiftSettings game={game} />
      <RuleSettings game={game} />
      <NumberRangeSettings game={game} />

      <section aria-labelledby="creature-title">
        <div className="section-head">
          <h2 id="creature-title">
            精靈：{petName}
            {petName !== form.name && `（${form.name}）`}
          </h2>
          <button
            className="button"
            disabled={busy || form.stage === 0}
            onClick={() => setResetting(true)}
          >
            重新選擇進化
          </button>
        </div>
      </section>

      <ExperienceSettings game={game} audio={audio} />
      <AccountSection cloud={cloud} state={cloudState} local={snapshot} />
      <DataSection game={game} linked={cloudState.account !== undefined} />

      <section aria-labelledby="history-title">
        <div className="section-head">
          <h2 id="history-title">操作紀錄</h2>
          <button
            className="button"
            disabled={busy || !undoable}
            onClick={() => void game.undoLatest()}
          >
            {undoable ? `復原最近一筆（${signed(undoable.amount)}）` : "沒有可復原的紀錄"}
          </button>
        </div>
        {snapshot.transactions.length === 0 ? (
          <p>還沒有紀錄。加第一顆星星後會出現在這裡。</p>
        ) : (
          <ol className="history">
            {snapshot.transactions.toReversed().map((t) => (
              <li key={t.id} className={reversed.has(t.id) ? "reversed" : undefined}>
                <strong>{signed(t.amount)}</strong>
                <span>
                  {describe(t)}
                  {t.reason && `：${t.reason}`}
                  {reversed.has(t.id) && <em>（已復原）</em>}
                </span>
                <time dateTime={t.createdAt}>{timeFormat.format(new Date(t.createdAt))}</time>
              </li>
            ))}
          </ol>
        )}
      </section>

      {resetting && (
        <Dialog title="重新選擇進化？" onCancel={() => setResetting(false)}>
          <p>
            {petName}會先變回上一個型態，孩子可以重新選擇。星星不變，已解鎖的型態也會保留。
          </p>
          <div className="dialog-actions">
            <button className="button" onClick={() => setResetting(false)}>
              取消
            </button>
            <button
              className="button primary"
              onClick={() => {
                setResetting(false);
                void game.resetEvolution();
              }}
            >
              重新選擇
            </button>
          </div>
        </Dialog>
      )}

      {deduction !== undefined && (
        <Dialog title="確認減少星星" onCancel={() => setDeduction(undefined)}>
          <p>
            現在 {snapshot.stars} 顆，減少後剩 {Math.max(0, snapshot.stars - deduction)} 顆。
          </p>
          <div className="dialog-actions">
            <button className="button" onClick={() => setDeduction(undefined)}>
              取消
            </button>
            <button
              className="button primary"
              onClick={() => {
                setDeduction(undefined);
                change(-deduction);
              }}
            >
              減少 {Math.min(deduction, snapshot.stars)} 顆
            </button>
          </div>
        </Dialog>
      )}
    </main>
  );
}
