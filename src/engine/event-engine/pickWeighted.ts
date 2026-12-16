/** 依權重隨機抽一個；沒有候選時為 undefined */
export function pickWeighted<T>(
  items: readonly T[],
  weightOf: (item: T) => number,
  random: () => number = Math.random,
): T | undefined {
  let roll = random() * items.reduce((sum, item) => sum + weightOf(item), 0);
  for (const item of items) {
    roll -= weightOf(item);
    if (roll < 0) return item;
  }
  return undefined;
}
