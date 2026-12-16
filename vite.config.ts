import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // 用相對路徑，放在網域根目錄或子路徑都能執行
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        // Firebase 登入頁走網路，不要被離線首頁取代
        navigateFallbackDenylist: [/^\/__\//],
        // 角色圖與錄音檔也要預先下載，離線才能完整遊玩
        globPatterns: ["**/*.{js,css,html,svg,png,webp,mp3,m4a,riv,json}"],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
      },
      includeAssets: ["apple-touch-icon.png", "icon.svg"],
      manifest: {
        name: "星獸樂園 StarBeast",
        short_name: "星獸樂園",
        description: "用星星陪精靈一起長大的親子遊戲",
        lang: "zh-TW",
        display: "standalone",
        theme_color: "#2b2f6b",
        background_color: "#2b2f6b",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
