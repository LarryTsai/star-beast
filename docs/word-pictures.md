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

## 第三批：動物和食物（已完成）

共 53 個字，新畫 52 張，恐龍沿用小寵物的圖。`duck` 和 `cookie` 之前就有。預覽：`docs/creature-preview/words-preview-8.png`。

| 檔名 | 單字 | 主題 | 原本的表情符號 |
|---|---|---|---|
| `dog.webp` | Dog 狗 | 動物 | 🐶 |
| `cat.webp` | Cat 貓 | 動物 | 🐱 |
| `pig.webp` | Pig 豬 | 動物 | 🐷 |
| `cow.webp` | Cow 牛 | 動物 | 🐮 |
| `horse.webp` | Horse 馬 | 動物 | 🐴 |
| `sheep.webp` | Sheep 綿羊 | 動物 | 🐑 |
| `goat.webp` | Goat 山羊 | 動物 | 🐐 |
| `chicken.webp` | Chicken 雞 | 動物 | 🐔 |
| `mouse.webp` | Mouse 老鼠 | 動物 | 🐭 |
| `lion.webp` | Lion 獅子 | 動物 | 🦁 |
| `tiger.webp` | Tiger 老虎 | 動物 | 🐯 |
| `elephant.webp` | Elephant 大象 | 動物 | 🐘 |
| `giraffe.webp` | Giraffe 長頸鹿 | 動物 | 🦒 |
| `zebra.webp` | Zebra 斑馬 | 動物 | 🦓 |
| `panda.webp` | Panda 貓熊 | 動物 | 🐼 |
| `koala.webp` | Koala 無尾熊 | 動物 | 🐨 |
| `kangaroo.webp` | Kangaroo 袋鼠 | 動物 | 🦘 |
| `crocodile.webp` | Crocodile 鱷魚 | 動物 | 🐊 |
| `snake.webp` | Snake 蛇 | 動物 | 🐍 |
| 沿用 `public/pets/dino.webp` | Dinosaur 恐龍 | 動物 | 🦕 |
| `camel.webp` | Camel 駱駝 | 動物 | 🐫 |
| `hippo.webp` | Hippo 河馬 | 動物 | 🦛 |
| `peacock.webp` | Peacock 孔雀 | 動物 | 🦚 |
| `parrot.webp` | Parrot 鸚鵡 | 動物 | 🦜 |
| `swan.webp` | Swan 天鵝 | 動物 | 🦢 |
| `unicorn.webp` | Unicorn 獨角獸 | 動物 | 🦄 |
| `banana.webp` | Banana 香蕉 | 食物 | 🍌 |
| `grapes.webp` | Grapes 葡萄 | 食物 | 🍇 |
| `watermelon.webp` | Watermelon 西瓜 | 食物 | 🍉 |
| `peach.webp` | Peach 桃子 | 食物 | 🍑 |
| `pear.webp` | Pear 梨子 | 食物 | 🍐 |
| `pineapple.webp` | Pineapple 鳳梨 | 食物 | 🍍 |
| `cherry.webp` | Cherry 櫻桃 | 食物 | 🍒 |
| `lemon.webp` | Lemon 檸檬 | 食物 | 🍋 |
| `tomato.webp` | Tomato 番茄 | 食物 | 🍅 |
| `corn.webp` | Corn 玉米 | 食物 | 🌽 |
| `broccoli.webp` | Broccoli 花椰菜 | 食物 | 🥦 |
| `potato.webp` | Potato 馬鈴薯 | 食物 | 🥔 |
| `cucumber.webp` | Cucumber 小黃瓜 | 食物 | 🥒 |
| `eggplant.webp` | Eggplant 茄子 | 食物 | 🍆 |
| `bread.webp` | Bread 麵包 | 食物 | 🍞 |
| `cheese.webp` | Cheese 起司 | 食物 | 🧀 |
| `pizza.webp` | Pizza 披薩 | 食物 | 🍕 |
| `hamburger.webp` | Hamburger 漢堡 | 食物 | 🍔 |
| `noodles.webp` | Noodles 麵 | 食物 | 🍜 |
| `rice.webp` | Rice 飯 | 食物 | 🍚 |
| `sushi.webp` | Sushi 壽司 | 食物 | 🍣 |
| `milk.webp` | Milk 牛奶 | 食物 | 🥛 |
| `juice.webp` | Juice 果汁 | 食物 | 🧃 |
| `donut.webp` | Donut 甜甜圈 | 食物 | 🍩 |
| `chocolate.webp` | Chocolate 巧克力 | 食物 | 🍫 |
| `popcorn.webp` | Popcorn 爆米花 | 食物 | 🍿 |
| `sandwich.webp` | Sandwich 三明治 | 食物 | 🥪 |

## 第四批：交通工具和衣服（已完成）

共 41 個字，新畫 40 張，火車沿用玩具的圖。預覽：`docs/creature-preview/words-preview-9.png`。

| 檔名 | 單字 | 主題 | 原本的表情符號 |
|---|---|---|---|
| `car.webp` | Car 汽車 | 交通工具 | 🚗 |
| `bus.webp` | Bus 公車 | 交通工具 | 🚌 |
| `taxi.webp` | Taxi 計程車 | 交通工具 | 🚕 |
| 沿用 `public/toys/train.webp` | Train 火車 | 交通工具 | 🚆 |
| `airplane.webp` | Airplane 飛機 | 交通工具 | ✈️ |
| `helicopter.webp` | Helicopter 直升機 | 交通工具 | 🚁 |
| `bicycle.webp` | Bicycle 腳踏車 | 交通工具 | 🚲 |
| `motorcycle.webp` | Motorcycle 摩托車 | 交通工具 | 🏍️ |
| `truck.webp` | Truck 卡車 | 交通工具 | 🚚 |
| `fire-truck.webp` | Fire truck 消防車 | 交通工具 | 🚒 |
| `ambulance.webp` | Ambulance 救護車 | 交通工具 | 🚑 |
| `police-car.webp` | Police car 警車 | 交通工具 | 🚓 |
| `tractor.webp` | Tractor 拖拉機 | 交通工具 | 🚜 |
| `ship.webp` | Ship 輪船 | 交通工具 | 🚢 |
| `scooter.webp` | Scooter 滑板車 | 交通工具 | 🛴 |
| `racing-car.webp` | Racing car 賽車 | 交通工具 | 🏎️ |
| `skateboard.webp` | Skateboard 滑板 | 交通工具 | 🛹 |
| `canoe.webp` | Canoe 獨木舟 | 交通工具 | 🛶 |
| `sled.webp` | Sled 雪橇 | 交通工具 | 🛷 |
| `cable-car.webp` | Cable car 纜車 | 交通工具 | 🚡 |
| `shirt.webp` | Shirt 上衣 | 衣服 | 👕 |
| `pants.webp` | Pants 褲子 | 衣服 | 👖 |
| `dress.webp` | Dress 洋裝 | 衣服 | 👗 |
| `shoes.webp` | Shoes 鞋子 | 衣服 | 👟 |
| `hat.webp` | Hat 帽子 | 衣服 | 👒 |
| `coat.webp` | Coat 外套 | 衣服 | 🧥 |
| `gloves.webp` | Gloves 手套 | 衣服 | 🧤 |
| `scarf.webp` | Scarf 圍巾 | 衣服 | 🧣 |
| `glasses.webp` | Glasses 眼鏡 | 衣服 | 👓 |
| `umbrella.webp` | Umbrella 雨傘 | 衣服 | ☂️ |
| `backpack.webp` | Backpack 書包 | 衣服 | 🎒 |
| `crown.webp` | Crown 皇冠 | 衣服 | 👑 |
| `ring.webp` | Ring 戒指 | 衣服 | 💍 |
| `boots.webp` | Boots 靴子 | 衣服 | 👢 |
| `cap.webp` | Cap 棒球帽 | 衣服 | 🧢 |
| `bow.webp` | Bow 蝴蝶結 | 衣服 | 🎀 |
| `watch.webp` | Watch 手錶 | 衣服 | ⌚ |
| `purse.webp` | Purse 錢包 | 衣服 | 👛 |
| `sunglasses.webp` | Sunglasses 太陽眼鏡 | 衣服 | 🕶️ |
| `tie.webp` | Tie 領帶 | 衣服 | 👔 |
| `sandals.webp` | Sandals 涼鞋 | 衣服 | 👡 |

## 第五批：身體和心情（已完成）

共 40 個字，全部新畫。心情由小星獸表演，舌頭是伸舌頭的小狗。預覽：`docs/creature-preview/words-preview-10.png`。

| 檔名 | 單字 | 主題 | 原本的表情符號 |
|---|---|---|---|
| `eye.webp` | Eye 眼睛 | 身體 | 👁️ |
| `ear.webp` | Ear 耳朵 | 身體 | 👂 |
| `nose.webp` | Nose 鼻子 | 身體 | 👃 |
| `mouth.webp` | Mouth 嘴巴 | 身體 | 👄 |
| `hand.webp` | Hand 手 | 身體 | ✋ |
| `foot.webp` | Foot 腳 | 身體 | 🦶 |
| `leg.webp` | Leg 腿 | 身體 | 🦵 |
| `arm.webp` | Arm 手臂 | 身體 | 💪 |
| `tooth.webp` | Tooth 牙齒 | 身體 | 🦷 |
| `tongue.webp` | Tongue 舌頭 | 身體 | 👅 |
| `finger.webp` | Finger 手指 | 身體 | ☝️ |
| `thumb.webp` | Thumb 大拇指 | 身體 | 👍 |
| `fist.webp` | Fist 拳頭 | 身體 | ✊ |
| `footprints.webp` | Footprints 腳印 | 身體 | 👣 |
| `bone.webp` | Bone 骨頭 | 身體 | 🦴 |
| `brain.webp` | Brain 大腦 | 身體 | 🧠 |
| `hands.webp` | Hands 雙手 | 身體 | 🙌 |
| `eyes.webp` | Eyes 一雙眼睛 | 身體 | 👀 |
| `beard.webp` | Beard 鬍子 | 身體 | 🧔 |
| `nails.webp` | Nails 指甲 | 身體 | 💅 |
| `glad.webp` | Glad 開心 | 心情 | 😄 |
| `sad.webp` | Sad 難過 | 心情 | 😢 |
| `angry.webp` | Angry 生氣 | 心情 | 😡 |
| `sleepy.webp` | Sleepy 想睡 | 心情 | 😴 |
| `surprised.webp` | Surprised 驚訝 | 心情 | 😲 |
| `sick.webp` | Sick 生病 | 心情 | 🤒 |
| `silly.webp` | Silly 搞笑 | 心情 | 😜 |
| `in-love.webp` | In love 好喜歡 | 心情 | 😍 |
| `cool.webp` | Cool 好酷 | 心情 | 😎 |
| `scared.webp` | Scared 害怕 | 心情 | 😨 |
| `shy.webp` | Shy 害羞 | 心情 | 😊 |
| `excited.webp` | Excited 興奮 | 心情 | 🤩 |
| `worried.webp` | Worried 擔心 | 心情 | 😟 |
| `thinking.webp` | Thinking 想一想 | 心情 | 🤔 |
| `quiet.webp` | Quiet 安靜 | 心情 | 🤫 |
| `laughing.webp` | Laughing 大笑 | 心情 | 😂 |
| `cold.webp` | Cold 好冷 | 心情 | 🥶 |
| `hot.webp` | Hot 好熱 | 心情 | 🥵 |
| `hungry.webp` | Hungry 肚子餓 | 心情 | 😋 |
| `calm.webp` | Calm 平靜 | 心情 | 😌 |

還沒畫的有 89 個字：人物 22、玩具樂器 18、日常用品 17、自然 14、太空 9、海邊 9。

## 圖到了之後

在 `mobile/src/room/WordPicture.tsx` 的 `PICTURES` 每張加一行，名稱就是檔名。
