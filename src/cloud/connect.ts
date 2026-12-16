import type { CloudClient } from "./cloudClient";
import { firebaseConfig } from "./firebaseConfig";

/** 本機模擬環境，不會連到真的 Google；用 npm run dev:cloud 啟動 */
const emulator = import.meta.env.DEV && import.meta.env.VITE_CLOUD_EMULATOR === "1";
const config = emulator ? {
      projectId: "demo-star-beast",
      apiKey: "demo",
      authDomain: "demo-star-beast.firebaseapp.com",
    } : firebaseConfig;

/** 登入元件較大，真的用到才載入 */
export const connectToCloud: (() => Promise<CloudClient>) | undefined = config
  ? async () => {
      const [{ connectCloud }, { webIdentity }] = await Promise.all([
        import("./cloudClient"),
        import("./webIdentity"),
      ]);
      return connectCloud(config, webIdentity, emulator);
    }
  : undefined;
