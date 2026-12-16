import { useState } from "react";
import { StyleSheet } from "react-native";
import { petNameOf } from "@game/features/creature-system/creatures";
import type { Game } from "@game/features/star-system/useGame";
import { BackupError, newGameData, parseBackup, toBackup, type GameData } from "@game/storage/backup";
import { pickBackup, shareBackup } from "../platform/backupFiles";
import { Button, Dialog, DialogActions, ParentGate, T } from "../ui/ui";
import { Row, Section } from "./controls";
import { dayOf } from "./timeOf";

type Step = { kind: "import"; data: GameData } | { kind: "reset" } | { kind: "resetAgain" };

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

  async function exportBackup() {
    setMessage("");
    const now = new Date();
    try {
      await shareBackup(toBackup(game.snapshot, now), `星獸樂園備份-${dayOf(now)}.json`);
    } catch (error) {
      console.error(error);
      setMessage("沒有匯出成功，請再試一次。");
    }
  }

  async function importBackup() {
    setMessage("");
    try {
      const text = await pickBackup();
      if (text !== undefined) setStep({ kind: "import", data: parseBackup(text) });
    } catch (error) {
      setMessage(
        error instanceof BackupError
          ? error.message
          : error instanceof RangeError
            ? "檔案太大，不是星獸樂園的備份檔。"
            : "無法讀取這個檔案，請再選一次。",
      );
    }
  }

  async function replace(data: GameData, done: string) {
    close();
    const saved = await game.replaceAll(data);
    setMessage(saved ? done : "沒有完成，原本的資料都還在。請再試一次。");
  }

  return (
    <Section title="遊戲資料">
      <T>
        {linked
          ? "資料存在這台裝置和你的雲端。也可以另外匯出一份備份。"
          : "資料只存在這台裝置。換裝置或移除 App 前，請先匯出備份。"}
      </T>
      <Row>
        <Button kind="primary" disabled={game.busy} onPress={() => void exportBackup()}>
          匯出備份
        </Button>
        <Button disabled={game.busy} onPress={() => void importBackup()}>
          匯入備份
        </Button>
        <Button disabled={game.busy} onPress={() => setStep({ kind: "reset" })}>
          重設遊戲
        </Button>
      </Row>
      {message !== "" && <T live>{message}</T>}

      {step?.kind === "import" && (
        <Dialog title="用備份取代目前資料？" onCancel={close}>
          <T>{`備份裡有 ${step.data.profile.stars} 顆星星、${petNameOf(step.data)}，以及 ${step.data.transactions.length} 筆紀錄。`}</T>
          <T>{`目前的 ${game.snapshot.stars} 顆星星和所有紀錄會被取代，無法復原。`}</T>
          {linked && <T>{SHARED_WARNING}</T>}
          <DialogActions>
            <Button onPress={close} style={styles.grow}>
              取消
            </Button>
            <Button kind="primary" onPress={() => void replace(step.data, "已匯入備份。")} style={styles.grow}>
              取代並匯入
            </Button>
          </DialogActions>
        </Dialog>
      )}
      {step?.kind === "reset" && (
        <Dialog title="重設遊戲？" onCancel={close}>
          <T>星星、精靈、圖鑑、玩具、紀錄和設定都會清除，無法復原。建議先匯出備份。</T>
          {linked && <T>{SHARED_WARNING}</T>}
          <DialogActions>
            <Button onPress={close} style={styles.grow}>
              取消
            </Button>
            <Button kind="primary" onPress={() => setStep({ kind: "resetAgain" })} style={styles.grow}>
              繼續
            </Button>
          </DialogActions>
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
    </Section>
  );
}

const styles = StyleSheet.create({ grow: { flex: 1 } });
