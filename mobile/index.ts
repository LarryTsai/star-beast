import { randomUUID } from "expo-crypto";
import { registerRootComponent } from "expo";
import { App } from "./src/App";

// 手機的 JavaScript 環境沒有內建 crypto.randomUUID，遊戲規則用它產生紀錄編號
const scope = globalThis as { crypto?: Partial<Crypto> };
scope.crypto ??= {};
scope.crypto.randomUUID ??= randomUUID as Crypto["randomUUID"];

registerRootComponent(App);
