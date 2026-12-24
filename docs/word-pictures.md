# 「找找看」單字圖清單（給 ART）

共 115 張。先畫第一批 32 張：這些單字沒有合適的表情符號，圖到了才會出題。其餘 83 張目前先用表情符號代替。

## 規格

- 放在 `public/words/`，檔名照下表，例如 `pillow.webp`。
- 512×512、webp、透明背景，和 `public/toys/` 的立體玩具同一個風格。
- 一張圖只畫一樣東西，置中，四周留約 5% 空白。不要文字、不要地面陰影。
- 會放在米白色卡片上，手機上約 75 像素寬，所以輪廓要清楚；白色的東西（雲、雪人、枕頭）要有明顯的陰影或邊緣。
- 小朋友要一眼認得出來。幽靈、巫婆、蜘蛛畫得可愛，不要嚇人。
- 已經有圖，不用畫：balloon、robot、star。

## 目前進度（2026-12-24）

- 第一批 32 張全部做好，檔案在 `public/words/`。
- 第二批做好 75 張，全部完成：`bed`、`door`、`apple`、`bird`、`fish`、`flower`、`butterfly`、`bee`、`tree`、`frog`、`carrot`、`ladybug`、`leaf`、`snail`、`ant`、`sun`、`cloud`、`rain`、`rainbow`、`clock`、`book`、`chair`、`sock`、`box`、`moon`、`earth`、`planet`、`comet`、`astronaut`、`alien`、`telescope`、`mushroom`、`bear`、`deer`、`squirrel`、`monkey`、`whale`、`dolphin`、`shark`、`turtle`、`crab`、`octopus`、`shell`、`wave`、`boat`、`island`、`berry`、`honey`、`santa`、`reindeer`、`christmas-tree`、`bell`、`snowman`、`red-envelope`、`firecracker`、`fireworks`、`dragon`、`dumpling`、`orange`、`mountain`、`lantern`、`candle`、`cake`、`candy`、`ice-cream`、`drum`、`egg`、`moon-cake`、`tea`、`pumpkin`、`ghost`、`witch`、`bat`、`spider`、`monster`。
- 第二批有 8 張沿用別處的圖，不用畫：`rocket`、`tent` 用 `public/toys/` 的同名圖，`present` 用 `public/toys/gift-pink.webp`；`fox`、`owl`、`hedgehog`、`penguin` 用 `public/pets/` 的同名圖，`rabbit` 用 `public/pets/bunny.webp`。
- 另外畫了 `cookie` 和 `duck`，給數學遊戲用，不在下面的清單裡。
- 原圖在 `docs/words/`，用 `python docs/creature-preview/make_words.py` 切開、去背。

## 第一批：圖到了才會出題

| 檔名 | 單字 | 場景 |
|---|---|---|
| `pillow.webp` | Pillow 枕頭 | 房間 |
| `blanket.webp` | Blanket 毯子 | 房間 |
| `lamp.webp` | Lamp 檯燈 | 房間 |
| `window.webp` | Window 窗戶 | 房間 |
| `table.webp` | Table 桌子 | 房間 |
| `mirror.webp` | Mirror 鏡子 | 房間 |
| `pajamas.webp` | Pajamas 睡衣 | 房間 |
| `toothbrush.webp` | Toothbrush 牙刷 | 房間 |
| `cup.webp` | Cup 杯子 | 房間 |
| `worm.webp` | Worm 蚯蚓 | 花園 |
| `spaceship.webp` | Spaceship 太空船 | 太空 |
| `helmet.webp` | Helmet 頭盔 | 太空 |
| `acorn.webp` | Acorn 橡實 | 森林 |
| `nest.webp` | Nest 鳥巢 | 森林 |
| `river.webp` | River 河流 | 森林 |
| `rock.webp` | Rock 石頭 | 森林 |
| `jellyfish.webp` | Jellyfish 水母 | 海邊 |
| `starfish.webp` | Starfish 海星 | 海邊 |
| `seahorse.webp` | Seahorse 海馬 | 海邊 |
| `lion-dance.webp` | Lion dance 舞獅 | 農曆新年 |
| `rice-ball.webp` | Rice ball 湯圓 | 元宵節 |
| `slide.webp` | Slide 溜滑梯 | 兒童節 |
| `swing.webp` | Swing 盪鞦韆 | 兒童節 |
| `dragon-boat.webp` | Dragon boat 龍舟 | 端午節 |
| `paddle.webp` | Paddle 船槳 | 端午節 |
| `rice-dumpling.webp` | Rice dumpling 粽子 | 端午節 |
| `bamboo.webp` | Bamboo 竹子 | 端午節 |
| `pomelo.webp` | Pomelo 柚子 | 中秋節 |
| `moon-rabbit.webp` | Moon rabbit 玉兔 | 中秋節 |
| `mask.webp` | Mask 面具 | 萬聖節 |
| `stocking.webp` | Stocking 聖誕襪 | 聖誕節 |
| `gingerbread.webp` | Gingerbread 薑餅 | 聖誕節 |

## 第二批：取代目前的表情符號

| 檔名 | 單字 | 場景 | 目前代替 |
|---|---|---|---|
| `bed.webp` | Bed 床 | 房間 | 🛏️ |
| `door.webp` | Door 門 | 房間 | 🚪 |
| `clock.webp` | Clock 時鐘 | 房間 | ⏰ |
| `book.webp` | Book 書 | 房間 | 📕 |
| `chair.webp` | Chair 椅子 | 房間 | 🪑 |
| `sock.webp` | Sock 襪子 | 房間 | 🧦 |
| `box.webp` | Box 盒子 | 房間 | 📦 |
| `flower.webp` | Flower 花 | 花園 | 🌸 |
| `butterfly.webp` | Butterfly 蝴蝶 | 花園 | 🦋 |
| `bee.webp` | Bee 蜜蜂 | 花園 | 🐝 |
| `bird.webp` | Bird 小鳥 | 花園 | 🐦 |
| `tree.webp` | Tree 樹 | 花園 | 🌳 |
| `leaf.webp` | Leaf 葉子 | 花園 | 🍃 |
| `ladybug.webp` | Ladybug 瓢蟲 | 花園 | 🐞 |
| `snail.webp` | Snail 蝸牛 | 花園 | 🐌 |
| `ant.webp` | Ant 螞蟻 | 花園 | 🐜 |
| `sun.webp` | Sun 太陽 | 花園 | ☀️ |
| `cloud.webp` | Cloud 雲 | 花園 | ☁️ |
| `rain.webp` | Rain 雨 | 花園 | 🌧️ |
| `rainbow.webp` | Rainbow 彩虹 | 花園 | 🌈 |
| `apple.webp` | Apple 蘋果 | 花園 | 🍎 |
| `carrot.webp` | Carrot 紅蘿蔔 | 花園 | 🥕 |
| `frog.webp` | Frog 青蛙 | 花園 | 🐸 |
| `moon.webp` | Moon 月亮 | 太空 | 🌙 |
| `earth.webp` | Earth 地球 | 太空 | 🌍 |
| `planet.webp` | Planet 行星 | 太空 | 🪐 |
| `rocket.webp` | Rocket 火箭 | 太空 | 🚀 |
| `astronaut.webp` | Astronaut 太空人 | 太空 | 👨‍🚀 |
| `alien.webp` | Alien 外星人 | 太空 | 👽 |
| `comet.webp` | Comet 彗星 | 太空 | ☄️ |
| `telescope.webp` | Telescope 望遠鏡 | 太空 | 🔭 |
| `bear.webp` | Bear 熊 | 森林 | 🐻 |
| `rabbit.webp` | Rabbit 兔子 | 森林 | 🐰 |
| `fox.webp` | Fox 狐狸 | 森林 | 🦊 |
| `deer.webp` | Deer 鹿 | 森林 | 🦌 |
| `owl.webp` | Owl 貓頭鷹 | 森林 | 🦉 |
| `squirrel.webp` | Squirrel 松鼠 | 森林 | 🐿️ |
| `hedgehog.webp` | Hedgehog 刺蝟 | 森林 | 🦔 |
| `monkey.webp` | Monkey 猴子 | 森林 | 🐵 |
| `mushroom.webp` | Mushroom 蘑菇 | 森林 | 🍄 |
| `berry.webp` | Berry 莓果 | 森林 | 🍓 |
| `mountain.webp` | Mountain 山 | 森林 | ⛰️ |
| `tent.webp` | Tent 帳篷 | 森林 | ⛺ |
| `honey.webp` | Honey 蜂蜜 | 森林 | 🍯 |
| `fish.webp` | Fish 魚 | 海邊 | 🐟 |
| `whale.webp` | Whale 鯨魚 | 海邊 | 🐳 |
| `dolphin.webp` | Dolphin 海豚 | 海邊 | 🐬 |
| `shark.webp` | Shark 鯊魚 | 海邊 | 🦈 |
| `turtle.webp` | Turtle 海龜 | 海邊 | 🐢 |
| `crab.webp` | Crab 螃蟹 | 海邊 | 🦀 |
| `octopus.webp` | Octopus 章魚 | 海邊 | 🐙 |
| `penguin.webp` | Penguin 企鵝 | 海邊 | 🐧 |
| `shell.webp` | Shell 貝殼 | 海邊 | 🐚 |
| `wave.webp` | Wave 海浪 | 海邊 | 🌊 |
| `boat.webp` | Boat 小船 | 海邊 | ⛵ |
| `island.webp` | Island 島 | 海邊 | 🏝️ |
| `red-envelope.webp` | Red envelope 紅包 | 農曆新年 | 🧧 |
| `firecracker.webp` | Firecracker 鞭炮 | 農曆新年 | 🧨 |
| `fireworks.webp` | Fireworks 煙火 | 農曆新年 | 🎆 |
| `dragon.webp` | Dragon 龍 | 農曆新年 | 🐲 |
| `dumpling.webp` | Dumpling 水餃 | 農曆新年 | 🥟 |
| `orange.webp` | Orange 橘子 | 農曆新年 | 🍊 |
| `lantern.webp` | Lantern 燈籠 | 元宵節 | 🏮 |
| `candle.webp` | Candle 蠟燭 | 元宵節 | 🕯️ |
| `cake.webp` | Cake 蛋糕 | 兒童節 | 🎂 |
| `candy.webp` | Candy 糖果 | 兒童節 | 🍬 |
| `ice-cream.webp` | Ice cream 冰淇淋 | 兒童節 | 🍦 |
| `drum.webp` | Drum 鼓 | 端午節 | 🥁 |
| `egg.webp` | Egg 蛋 | 端午節 | 🥚 |
| `moon-cake.webp` | Moon cake 月餅 | 中秋節 | 🥮 |
| `tea.webp` | Tea 茶 | 中秋節 | 🍵 |
| `pumpkin.webp` | Pumpkin 南瓜 | 萬聖節 | 🎃 |
| `ghost.webp` | Ghost 幽靈 | 萬聖節 | 👻 |
| `witch.webp` | Witch 巫婆 | 萬聖節 | 🧙‍♀️ |
| `bat.webp` | Bat 蝙蝠 | 萬聖節 | 🦇 |
| `spider.webp` | Spider 蜘蛛 | 萬聖節 | 🕷️ |
| `monster.webp` | Monster 怪獸 | 萬聖節 | 👾 |
| `santa.webp` | Santa 聖誕老人 | 聖誕節 | 🎅 |
| `reindeer.webp` | Reindeer 馴鹿 | 聖誕節 | 🦌 |
| `christmas-tree.webp` | Christmas tree 聖誕樹 | 聖誕節 | 🎄 |
| `present.webp` | Present 禮物 | 聖誕節 | 🎁 |
| `bell.webp` | Bell 鈴鐺 | 聖誕節 | 🔔 |
| `snowman.webp` | Snowman 雪人 | 聖誕節 | ⛄ |

## 圖到了之後

在 `mobile/src/room/WordPicture.tsx` 的 `PICTURES` 每張加一行，名稱就是檔名。
