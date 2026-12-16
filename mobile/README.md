# 星獸樂園 Android App

React Native（Expo）版本。遊戲規則、存檔格式、同步和角色圖都和上層的網頁版共用：
規則在 `../src`，角色圖在 `../public/creatures`。這個資料夾只放手機專屬的畫面、動畫、存檔、音效和登入。

## 先在電腦上看看

```powershell
npm install
npm start -- --web
```

瀏覽器版只是預覽用，部分效果和手機不同（例如圖鑑裡還沒遇見的精靈，手機上是黑色剪影）。

## 用手機試玩（不能綁定 Google 帳號）

1. 手機安裝 Expo Go。
2. 電腦執行 `npm start`，用 Expo Go 掃畫面上的 QR code。

## 安裝正式 App（可以綁定 Google 帳號）

需要 Android Studio（含 Android SDK，可以裝在 D 槽）。

1. 手機開啟「開發人員選項」和「USB 偵錯」，接上電腦。
2. 在 Firebase 主控台的專案設定新增 Android 應用程式：
   - 套件名稱：`com.larry.starbeast`
   - SHA-1：`5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
     （開發測試用的共用簽章，所有 React Native 專案都一樣；正式上架前要換成自己的簽章，再加一組 SHA-1）
3. 執行：

```powershell
npm run android
```

## 用 Expo 打包，之後線上更新

不需要 Android Studio。以下都在 `mobile` 資料夾執行。

### 第一次設定

1. 在 https://expo.dev 註冊帳號，然後登入：

```powershell
npx eas-cli login
```

2. 建立專案並連上更新服務（會把專案編號和更新網址寫進 `app.json`）：

```powershell
npx eas-cli update:configure
```

### 做安裝檔（APK）

```powershell
npm run apk
```

- 第一次會問要不要產生簽章，選「是」，由 Expo 保管。之後每次都要用同一把，才能蓋過舊版安裝並保留進度。
- 完成後用手機開啟它給的連結下載安裝。
- 要綁定 Google 帳號的話，執行 `npx eas-cli credentials -p android` 找到這把簽章的 SHA-1，加到 Firebase 的 Android 應用程式。它和上面開發測試用的 SHA-1 不同。

### 發布線上更新

```powershell
npm run release -- --message "加上聖誕節"
```

手機開啟 App 時會在背景下載，下次開啟換上。家長模式的「遊戲更新」可以馬上檢查並換上。

### 什麼時候要重做安裝檔

線上更新只能換畫面、玩法、圖片、聲音和文字，一次最多 1000 個檔案。

只改 App 圖示時，重做安裝檔就好，`version` 不用變。改了下面任何一項，要先把 `app.json` 的 `version` 加大（例如 1.0.0 改成 1.1.0），再做新的安裝檔：

- `app.json` 的權限或 plugins
- 新增、移除或升級含有手機原生程式的套件，包括 Expo 升級

`version` 不同的手機不會收到彼此的更新，所以忘記加大版本，舊手機可能會下載到不相容的內容而打不開。

## 檢查

```powershell
npm run typecheck
```

網頁版的測試（`npm test`，在上層資料夾）也涵蓋了手機用的 SQLite 存檔。
