import { useEffect, useState } from "react";
import { Dialog } from "../../components/Dialog";
import type { CloudState, CloudSync } from "../../cloud/cloudSync";
import type { GameData } from "../../storage/backup";
import { petNameOf } from "../creature-system/creatures";

interface Props {
  cloud: CloudSync;
  state: CloudState;
  local: GameData;
}

const timeFormat = new Intl.DateTimeFormat("zh-TW", { dateStyle: "short", timeStyle: "short" });

function describePhase({ phase, syncedAt, pending }: CloudState): string {
  const saved = syncedAt ? `上次同步：${timeFormat.format(new Date(syncedAt))}` : "";
  switch (phase) {
    case "syncing":
      return "同步中…";
    case "synced":
      return pending ? "有新的變更，幾秒後會同步。" : saved;
    case "offline":
      return `現在沒有網路，可以照常玩，連上後會自動同步。${saved}`;
    case "failed":
      return `這次沒有同步成功，進度都還在這台裝置上。網路恢復、有新的變更或下次打開遊戲時會再試。${saved}`;
    case "outdated":
      return "另一台裝置的遊戲版本比較新。請關掉遊戲再打開，更新後就能同步。";
    case "ask":
      return "請先選擇要留下哪一份進度。";
    default:
      return "";
  }
}

const describeGame = (game: GameData) =>
  `${game.profile.stars} 顆星星、${petNameOf(game)}、${game.room.length} 個玩具`;

/** 綁定 Google 帳號，讓多台裝置共用同一份進度 */
export function AccountSection({ cloud, state, local }: Props) {
  const { account, phase, ready, cloudGame } = state;
  const [step, setStep] = useState<"unlink" | "delete">();
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const close = () => setStep(undefined);

  useEffect(() => {
    if (cloud.available) void cloud.prepare();
  }, [cloud]);

  if (!cloud.available) return null;

  async function signIn() {
    setMessage("");
    setWorking(true);
    const result = await cloud.signIn();
    setWorking(false);
    if (result === "blocked") setMessage("瀏覽器擋住了登入視窗。請允許彈出視窗後再試一次。");
    if (result === "failed") setMessage("沒有登入成功。請確認網路後再試一次。");
  }

  async function deleteCloud() {
    close();
    setWorking(true);
    const deleted = await cloud.deleteCloud();
    setWorking(false);
    setMessage(
      deleted
        ? "已刪除雲端資料並解除綁定。這台裝置的進度還在。"
        : "沒有刪除成功，雲端資料還在。請再試一次。",
    );
  }

  return (
    <section aria-labelledby="account-title">
      <h2 id="account-title">Google 帳號</h2>
      {account ? (
        <>
          <p className="account">
            <strong>{account.name || "已綁定"}</strong>
            <span>{account.email}</span>
          </p>
          <p role="status">{describePhase(state)}</p>
          <div className="data-actions">
            <button
              className="button primary"
              disabled={working || phase === "syncing"}
              onClick={() => void cloud.sync()}
            >
              立即同步
            </button>
            <button className="button" disabled={working} onClick={() => setStep("unlink")}>
              解除綁定
            </button>
            <button className="button" disabled={working || !ready} onClick={() => setStep("delete")}>
              刪除雲端資料
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            {phase === "expired"
              ? "登入已過期，請重新登入，這台的進度才會繼續同步。"
              : phase === "removed"
                ? "雲端資料已在另一台裝置刪除，這台也已解除綁定。這裡的進度還在。"
                : "用爸爸或媽媽的帳號綁定後，手機和平板會共用同一份進度，換裝置也不會不見。"}
          </p>
          <div className="data-actions">
            <button
              className="button google"
              disabled={!ready || working}
              onClick={() => void signIn()}
            >
              <GoogleMark />
              使用 Google 帳號{phase === "expired" ? "重新登入" : "綁定"}
            </button>
          </div>
          <p className="fine-print">
            會存到雲端的有：帳號的名稱與信箱、星星紀錄和原因、精靈和牠的名字、玩具、禮物名稱和設定。遊戲不會要求孩子的姓名或照片，雲端資料隨時可以刪除。
          </p>
        </>
      )}
      {message && <p role="status">{message}</p>}

      {account && cloudGame && (
        <Dialog title="要留下哪一份進度？" onCancel={() => void cloud.unlink()}>
          <p>這個帳號已經有另一份進度，只能留下一份，另一份會被取代。</p>
          <div className="save-choices">
            <button className="button" onClick={() => void cloud.sync("cloud")}>
              <strong>用雲端的</strong>
              <span>{describeGame(cloudGame)}</span>
            </button>
            <button className="button" onClick={() => void cloud.sync("local")}>
              <strong>用這台裝置的</strong>
              <span>{describeGame(local)}</span>
            </button>
          </div>
          <div className="dialog-actions">
            <button className="button" onClick={() => void cloud.unlink()}>
              先不要綁定
            </button>
          </div>
        </Dialog>
      )}

      {step === "unlink" && (
        <Dialog title="解除綁定？" onCancel={close}>
          <p>這台裝置的進度會留著，但不再和其他裝置同步。雲端的進度也會保留，之後可以再綁定。</p>
          <div className="dialog-actions">
            <button className="button" onClick={close}>
              取消
            </button>
            <button
              className="button primary"
              onClick={() => {
                close();
                void cloud.unlink();
              }}
            >
              解除綁定
            </button>
          </div>
        </Dialog>
      )}

      {step === "delete" && (
        <Dialog title="刪除雲端資料？" onCancel={close}>
          <p>
            雲端上的進度會永久刪除，所有裝置都會解除綁定。每台裝置上的進度會留著。需要再登入一次確認身分。
          </p>
          <div className="dialog-actions">
            <button className="button" onClick={close}>
              取消
            </button>
            <button className="button primary" onClick={() => void deleteCloud()}>
              永久刪除
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.600l6.9-6.900C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.200l8 6.200C12.4 13.7 17.7 9.5 24 9.500z" />
      <path fill="#4285F4" d="M47 24.600c0-1.6-.2-3.1-.4-4.600H24v9h12.900c-.6 3-2.3 5.5-4.8 7.200l7.7 6C44.4 38 47 31.8 47 24.600z" />
      <path fill="#FBBC05" d="M10.5 28.600A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.600l-8-6.200A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.800l7.9-6.200z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.800l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.900l-8 6.200C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}
