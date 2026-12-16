import type { CreatureAttribute } from "../shared/types/game";

const LAYERS = [
  "tail", "tailStar", "armL", "armR", "body", "bellyStar", "earL", "earR", "head", "crown",
  "faceBlink", "faceLaugh", "faceSurprised", "faceThinking", "faceYawn",
] as const;

export type LayerName = (typeof LAYERS)[number];

interface Layer {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 旋轉軸心，畫布座標 */
  pivot: [number, number];
}

/** 一隻角色的分層圖；座標都以原圖畫布為準 */
export interface CreatureArt {
  layers: Record<LayerName, Layer>;
  urlOf(layer: LayerName): string;
}

type Form = CreatureAttribute | "BASE";

/** 已有正式分層圖的角色，值為 public/creatures 裡的資料夾；沒列出的使用暫代圖 */
const FOLDERS: Partial<Record<Form, string>> = { BASE: "starter" };

const loaded = new Map<Form, CreatureArt>();

export const creatureArt = (attribute?: CreatureAttribute) => loaded.get(attribute ?? "BASE");

/** 顯示遊戲前先載入，避免部位一塊一塊出現；載入失敗時改用暫代圖，不影響遊玩 */
export async function loadCreatureArt(): Promise<void> {
  await Promise.all(
    (Object.entries(FOLDERS) as [Form, string][]).map(async ([form, folder]) => {
      const base = `${import.meta.env.BASE_URL}creatures/${folder}/`;
      const urlOf = (layer: LayerName) => `${base}${layer}.webp`;
      try {
        const response = await fetch(`${base}rig.json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { layers } = (await response.json()) as Pick<CreatureArt, "layers">;
        const missing = LAYERS.filter((layer) => !layers[layer]);
        if (missing.length > 0) throw new Error(`缺少分層：${missing.join("、")}`);
        await Promise.all(
          // 不用 decode()：它要等畫面更新，App 在背景開啟時會卡住啟動
          LAYERS.map(
            (layer) =>
              new Promise<void>((resolve, reject) => {
                const image = new Image();
                image.onload = () => resolve();
                image.onerror = () => reject(new Error(`無法載入分層 ${layer}`));
                image.src = urlOf(layer);
              }),
          ),
        );
        loaded.set(form, { layers, urlOf });
      } catch (error) {
        console.warn(`角色圖 ${folder} 無法載入，改用暫代圖`, error);
      }
    }),
  );
}
