import { useState } from "react";
import { downloadUpdate, publishedAt, restart, updatesAvailable } from "../platform/updates";
import { COLORS } from "../ui/theme";
import { Button, T } from "../ui/ui";
import { Section } from "./controls";
import { timeOf } from "./timeOf";

type Progress = "idle" | "checking" | "latest" | "ready" | "failed";

const MESSAGES: Partial<Record<Progress, string>> = {
  checking: "正在檢查…",
  latest: "已經是最新版了。",
  ready: "新版下載好了，重新開啟就會換上。星星和進度都會保留。",
  failed: "沒有更新成功。請確認網路，再試一次。",
};

/** 平常開啟 App 時會自己下載，下次開啟換上；這裡讓家長不用等 */
export function UpdateSection() {
  const [progress, setProgress] = useState<Progress>("idle");
  if (!updatesAvailable) return null;

  async function attempt(work: () => Promise<Progress>) {
    setProgress("checking");
    try {
      setProgress(await work());
    } catch (error) {
      console.error(error);
      setProgress("failed");
    }
  }
  const check = () => attempt(async () => ((await downloadUpdate()) ? "ready" : "latest"));
  const apply = () =>
    attempt(async () => {
      await restart();
      return "ready";
    });

  return (
    <Section title="遊戲更新">
      {publishedAt && <T color={COLORS.muted}>{`目前版本：${timeOf(publishedAt)}`}</T>}
      {progress === "ready" ? (
        <Button kind="primary" onPress={() => void apply()}>
          重新開啟並更新
        </Button>
      ) : (
        <Button disabled={progress === "checking"} onPress={() => void check()}>
          檢查更新
        </Button>
      )}
      <T live>{MESSAGES[progress] ?? ""}</T>
    </Section>
  );
}
