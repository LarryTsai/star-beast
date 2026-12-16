/** 裝置或遊戲設定任一要求時，降低動態效果；樣式在 app.css */
export function isMotionReduced(): boolean {
  return (
    document.documentElement.classList.contains("reduced-motion") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function applyMotionSetting(reduced: boolean) {
  document.documentElement.classList.toggle("reduced-motion", reduced);
}
