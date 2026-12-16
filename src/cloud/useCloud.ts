import { useEffect, useSyncExternalStore } from "react";
import type { Game } from "../features/star-system/useGame";
import type { CloudState, CloudSync } from "./cloudSync";

/** 雲端帶來新進度時更新畫面；回傳同步狀態供家長模式顯示 */
export function useCloud(cloud: CloudSync, { refresh }: Game): CloudState {
  useEffect(() => {
    const stop = cloud.onGameChanged(() => void refresh());
    // 啟動同步若剛好在畫面出現前完成，這裡補讀一次
    if (cloud.available) void refresh();
    return stop;
  }, [cloud, refresh]);
  return useSyncExternalStore(cloud.subscribe, cloud.state);
}
