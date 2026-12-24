const fs = require("fs");
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const gameRules = path.resolve(__dirname, "../src");
// 角色、背景、介面圖與玩具都由美術產生在上層 public
const artwork = ["creatures", "backgrounds", "ui", "toys", "seasons", "princesses", "words", "gear", "pets", "habits"]
  .map((folder) => path.resolve(__dirname, "../public", folder))
  // 節日圖還沒做好時沒有這個資料夾，監看不存在的資料夾會啟動失敗
  .filter((folder) => fs.existsSync(folder));

// 遊戲規則與圖片放在上層
config.watchFolders = [gameRules, ...artwork];

// 合併後的單字語音
config.resolver.assetExts = [...new Set([...config.resolver.assetExts, "bin"])];

// 共用程式與圖片用到的套件一律取自 App 這邊，避免同時載入兩份 React
config.resolver.resolveRequest = (context, name, platform) => {
  // tsconfig 的路徑對應只給型別檢查用，打包時由這裡處理
  if (name.startsWith("@game/")) {
    return context.resolveRequest(context, path.join(gameRules, name.slice("@game/".length)), platform);
  }
  const shared = [gameRules, ...artwork].some((folder) => context.originModulePath.startsWith(folder + path.sep));
  const fromApp = shared && !name.startsWith(".");
  return context.resolveRequest(
    fromApp ? { ...context, originModulePath: path.join(__dirname, "index.ts") } : context,
    name,
    platform,
  );
};

module.exports = config;
