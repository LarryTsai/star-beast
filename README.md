# 星獸樂園 StarBeast

給 3～6 歲孩子和爸媽一起玩的養成遊戲。孩子做到一件好事就加一顆星星，星星會讓小星獸長大、進化，還能換禮物佈置房間。

![串門子、我的家、猜猜看和動作劇場的畫面](docs/images/screenshots.webp)

## 遊戲內容

- **收集星星：** 孩子自己按「我好棒 +1」，每天有上限；滿了可以請家長再加。
- **養小星獸：** 摸摸牠、看牠走來走去，收集夠了就進化成雷光獸或星光獸。
- **唸咒語：** 「叭哩叭哩不」會變身，另外四個咒語各有動作和特效。
- **佈置房間：** 星星累積到一定數量就能拆禮物，共 12 個玩具，可以拖到喜歡的位置。
- **收集貼紙：** 玩具都拿完後，每 5 顆星星可以拆一張單字貼紙，共 309 張，點貼紙會唸英文。
- **公主衣櫥：** 童話裡的公主會來敲門，住進小星獸的家。8 位公主、18 件洋裝可以任意搭配，換好會說英文。
- **猜猜看：** 聽英文選圖片，18 個分類、341 題，動物、顏色、數字、字母都有。
- **朋友串門子：** 葉葉獸和泡泡獸會來玩，也可以去牠們家。
- **節日：** 聖誕節和萬聖節會換背景和裝扮，還有特別的客人。

答錯或沒做到都不會被處罰；猜猜看答錯只會鼓勵，不扣星星。

## 家長區

進入前要先回答一題乘法。可以調整星星和每日上限、設定真實禮物、調聲音、看紀錄、匯出備份，也能綁定 Google 帳號，讓手機和平板共用進度。

## 隱私

- 沒有廣告，也沒有追蹤。
- 進度預設只存在裝置上；家長綁定 Google 帳號後才會同步到雲端。
- 每個帳號只能讀寫自己的資料，規則在 [firestore.rules](firestore.rules)。
- 不會要求孩子的姓名或照片。

## 專案結構

| 位置 | 內容 |
|---|---|
| [mobile/](mobile/) | Android App（Expo、React Native），目前主要的版本 |
| [src/](src/) | 遊戲規則、存檔和同步，App 和網頁版共用；也包含較早的網頁版畫面 |
| [public/](public/) | 角色、背景、玩具和節日圖片 |
| [docs/](docs/) | 產品提案、角色原圖和設定說明 |

網頁版沒有 App 較新的功能，例如咒語、猜猜看分類和節日裝扮。

## 在電腦上執行

需要 Node.js。先安裝兩邊的套件，`mobile` 用到上層的規則和圖片，所以要下載整個專案：

```powershell
npm install
npm install --prefix mobile
```

預覽 App 畫面：

```powershell
npm start --prefix mobile -- --web
```

執行測試：

```powershell
npm test
```

安裝到手機、打包 APK 和發布更新，請看 [mobile/README.md](mobile/README.md)。

## 使用自己的 Google 登入

`src/cloud/firebaseConfig.ts` 指向這個專案自己的 Firebase。要另外架設時，請照 [docs/google-login-setup.md](docs/google-login-setup.md) 建立你的 Firebase 專案並換掉設定。

## 素材來源

- 角色和場景圖用 AI 產生後，再切成圖層製作動畫。
- 英文語音用開源模型 [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) 產生。
- 背景音樂由 [make-music.py](mobile/scripts/make-music.py) 合成。

## 授權

目前沒有附授權條款，程式和素材的權利由作者保留。
