import { useState } from "react";
import { Dialog } from "../../components/Dialog";
import { ParentGate } from "../../components/ParentGate";
import { BackupError, newGameData, parseBackup, toBackup, type GameData } from "../../storage/backup";
import { petNameOf } from "../creature-system/creatures";
import type { Game } from "../star-system/useGame";

type Step = { kind: "import"; data: GameData } | { kind: "reset" } | { kind: "resetAgain" };

const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

interface Props {
  game: Game;
  /** 已綁定帳號時，重設與匯入會影響所有裝置 */
  linked: boolean;
}

const SHARED_WARNING = "這個帳號綁定的其他裝置也會一起換掉。";

export function DataSection({ game, linked }: Props) {
  const [step, setStep] = useState<Step>();
  const [message, setMessage] = useState("");
  const close = () => setStep(undefined);

  function exportBackup() {
    const now = new Date();
    const url = URL.createObjectURL(
      new Blob([toBackup(game.snapshot, now)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    // sv-SE 的日期格式為 YYYY-MM-DD
    link.download = `星獸樂園備份-${now.toLocaleDateString("sv-SE")}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMessage("已匯出備份檔。");
  }

  async function chooseFile(file: File | undefined) {
    if (!file) return;
    setMessage("");
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new BackupError("檔案太大，不是星獸樂園的備份檔。");
      setStep({ kind: "import", data: parseBackup(await file.text()) });
    } catch (error) {
      setMessage(error instanceof BackupError ? error.message : "無法讀取這個檔案，請再選一次。");
    }
  }

  async function replace(data: GameData, done: string) {
    close();
    const saved = await game.replaceAll(data);
    setMessage(saved ? done : "沒有完成，原本的資料都還在。請再試一次。");
  }

  return (
    <section aria-labelledby="data-title">
      <h2 id="data-title">遊戲資料</h2>
      <p>
        {linked
          ? "資料存在這台裝置和你的雲端。也可以另外匯出一份備份。"
          : "資料只存在這台裝置。換裝置或清除瀏覽器資料前，請先匯出備份。"}
      </p>
      <div className="data-actions">
        <button className="button primary" disabled={game.busy} onClick={exportBackup}>
          匯出備份
        </button>
        <label className="button file-button">
          匯入備份
          <input
            type="file"
            accept="application/json,.json"
            disabled={game.busy}
            onChange={(event) => {
              void chooseFile(event.target.files?.[0]);
              // 清空後，再選同一個檔案也會觸發
              event.target.value = "";
            }}
          />
        </label>
        <button className="button" disabled={game.busy} onClick={() => setStep({ kind: "reset" })}>
          重設遊戲
        </button>
      </div>
      <p role="status">{message}</p>

      {step?.kind === "import" && (
        <Dialog title="用備份取代目前資料？" onCancel={close}>
          <p>
            備份裡有 {step.data.profile.stars} 顆星星、
            {petNameOf(step.data)}，以及{" "}
            {step.data.transactions.length} 筆紀錄。
          </p>
          <p>目前的 {game.snapshot.stars} 顆星星和所有紀錄會被取代，無法復原。</p>
          {linked && <p>{SHARED_WARNING}</p>}
          <div className="dialog-actions">
            <button className="button" onClick={close}>
              取消
            </button>
            <button
              className="button primary"
              onClick={() => void replace(step.data, "已匯入備份。")}
            >
              取代並匯入
            </button>
          </div>
        </Dialog>
      )}

      {step?.kind === "reset" && (
        <Dialog title="重設遊戲？" onCancel={close}>
          <p>星星、精靈、圖鑑、玩具、紀錄和設定都會清除，無法復原。建議先匯出備份。</p>
          {linked && <p>{SHARED_WARNING}</p>}
          <div className="dialog-actions">
            <button className="button" onClick={close}>
              取消
            </button>
            <button className="button primary" onClick={() => setStep({ kind: "resetAgain" })}>
              繼續
            </button>
          </div>
        </Dialog>
      )}

      {step?.kind === "resetAgain" && (
        <ParentGate
          title="最後確認：清除所有資料"
          confirmLabel="全部清除"
          onCancel={close}
          onPass={() => void replace(newGameData(new Date()), "遊戲已重設。")}
        />
      )}
    </section>
  );
}
