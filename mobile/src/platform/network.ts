import * as Network from "expo-network";
import type { SyncOptions } from "@game/cloud/cloudSync";

/** 追蹤連線狀態，讓同步在離線時不嘗試、恢復時補傳 */
export async function watchNetwork(): Promise<SyncOptions> {
  const usable = (state: Network.NetworkState) => state.isConnected !== false;
  let online = usable(await Network.getNetworkStateAsync().catch(() => ({})));
  const listeners = new Set<() => void>();
  Network.addNetworkStateListener((state) => {
    const back = !online && usable(state);
    online = usable(state);
    if (back) listeners.forEach((tell) => tell());
  });
  return { isOnline: () => online, onOnline: (listener) => void listeners.add(listener) };
}
