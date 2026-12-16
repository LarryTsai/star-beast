import { connectCloud, type CloudClient } from "@game/cloud/cloudClient";
import { firebaseConfig } from "@game/cloud/firebaseConfig";
import { webIdentity } from "@game/cloud/webIdentity";

/** 瀏覽器預覽用彈出視窗登入，和網頁版相同；手機上改用 cloud.ts 的原生登入 */
export const connectToCloud: (() => Promise<CloudClient>) | undefined = firebaseConfig
  ? async () => connectCloud(firebaseConfig!, webIdentity)
  : undefined;
