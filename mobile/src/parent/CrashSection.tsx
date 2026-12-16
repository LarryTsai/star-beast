import { useState } from "react";
import { shareText } from "../platform/backupFiles";
import { describeSession, lastCrash } from "../platform/diary";
import { COLORS } from "../ui/theme";
import { Button, T } from "../ui/ui";
import { Section } from "./controls";

/** 上次玩到一半當掉時才出現；紀錄只在這支手機，家長按了才會分享出去 */
export function CrashSection() {
  const [crash] = useState(lastCrash);
  const [message, setMessage] = useState("");
  if (!crash) return null;
  return (
    <Section
      title="上次沒有正常關閉"
      action={
        <Button
          onPress={() =>
            void shareText(describeSession(crash), "星獸樂園當機紀錄.txt").catch((error: unknown) => {
              console.error(error);
              setMessage("沒有分享成功，請再試一次。");
            })
          }
        >
          分享紀錄
        </Button>
      }
    >
      <T size={0.9} color={COLORS.muted}>
        紀錄裡只有時間、畫面名稱和錯誤訊息，可以用來找出當機的原因。
      </T>
      {message !== "" && <T live>{message}</T>}
    </Section>
  );
}
