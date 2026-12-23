# 公主衣櫥：角色圖和提示詞

## 檔名

圖放進 `docs/20261215/princess/`，檔名用下面表格的編號，例如 `snow-white.png`、`dress-apple.png`。
這樣不用一張一張猜是誰。

## 做法

所有公主共用同一個姿勢。程式把「頭和頭髮」跟「身體和洋裝」分開，任何公主都能穿任何洋裝。
24 位角色加 30 件洋裝只要畫 54 張圖，就有 720 種搭配；先畫第一批，其他慢慢加。

所以最重要的是**姿勢、大小、位置每張都一樣**。先做出一張滿意的底圖，其他都用 Gemini 的改圖功能，
附上底圖，只改頭或只改洋裝。

造型依照原本的童話設計。故事本身大家都能用，但電影和電視卡通畫的造型有版權，
所以只參考故事裡的特色（玻璃鞋、長辮子、紅斗篷），不要附卡通截圖給 Gemini，也不要寫卡通或電影公司的名字。

## 第一步：底圖（白雪公主）

附上這張立體星光獸的參考圖：`docs/20261215/Gemini_Generated_Image_vizx3evizx3evizx.jpeg`，然後貼上：

> Create a cute 3D plush-toy style princess doll in the same soft, rounded, high-quality toy rendering style as the reference image. Original design, not resembling any movie character. Snow White from the classic fairy tale: short wavy black hair, red ribbon headband with a small gold tiara, fair skin, rosy cheeks, big friendly eyes, gentle smile. Chibi proportions, head about 40% of total height. Full body, facing straight forward, standing upright, perfectly symmetrical pose, arms slightly away from the body, hands open. The neck is clearly visible and not covered by hair. Plain knee-length white dress with short sleeves, white shoes. Plain solid light gray background, no shadow, no text, no props, nothing cropped. Square image.

## 第二步：試一件洋裝

附上剛做好的底圖，貼上：

> Edit this image. Change ONLY the dress and shoes. Keep the head, face, hair, skin, neck, hands, pose, body size, position, camera and background exactly the same. New outfit: a floor-length ice-blue ball gown with sparkly star patterns, puffy short sleeves and a wide skirt. The neck stays clearly visible.

## 第三步：試一位公主

附上底圖，貼上：

> Edit this image. Change ONLY the head: face, hair and headwear. Keep the dress, body, neck, hands, pose, size, position, camera and background exactly the same. Original design, not resembling any movie character. New character: Rapunzel from the classic fairy tale, with very long golden hair in one thick braid that falls in front over one shoulder, decorated with small flowers.

這三張已經做好，位置完全對得起來。`dress-ice-crystal` 就是第二步的冰藍色洋裝。

## 第四步：先做這 8 張

這 8 張都做好了，第一批 8 位公主的頭也到齊了（2026-12-23）。接著做剩下的洋裝。
洋裝又做好 23 件：梅花、海洋、星空、向日葵、蛋糕、芭蕾、聖誕、獨角獸、孔雀、糖果、小紅斗篷、萬聖節、蝴蝶、薰衣草、櫻花、森林、星獸、寶石、天鵝、藍莓、睡覺、下雨天、上學，都附 `cinderella` 來改。30 件全部完成。
顏色鮮豔的洋裝如果有白邊，把檔名加進 `cut-princess.py` 的 `VIVID`；淺色洋裝有白邊時改加進 `PALE`；短裙加進 `SHORTER`。袖口蓋到手的加進 `LONG_CUFFS`，布的顏色反射到手臂的加進 `GLOWING`，裙子下面影子偏藍的加進 `COOL_SHADOW`。
白色洋裝和灰色背景太像，切圖時要另外描外框，所以盡量選有顏色的。

每張都開新對話，**附上指定的原圖**，不要拿改過好幾次的圖接著改，位置才不會慢慢跑掉。
一次只改一樣，做好就用編號存檔。

| 順序 | 檔名 | 附哪張圖 | 改什麼 |
|---|---|---|---|
| 1 | `cinderella` | `dress-ice-crystal.jpeg` | 用下面的「換頭」，灰姑娘 |
| 2 | `dress-apple` | 做好的 `cinderella` | 用下面的「換洋裝」，蘋果 |
| 3 | `dress-rose` | 做好的 `cinderella` | 玫瑰 |
| 4 | `dress-rainbow` | 做好的 `cinderella` | 彩虹 |
| 5 | `dress-strawberry` | 做好的 `cinderella` | 草莓 |
| 6 | `dress-snowflake` | 做好的 `cinderella` | 雪花 |
| 7 | `dress-gold` | 做好的 `cinderella` | 金色 |
| 8 | `eyes-closed` | `snow-white.jpeg` | 用下面的「閉眼睛」 |

灰姑娘的頭髮盤起來，肩膀完全露出來，所以**所有洋裝都附她的圖來改**；頭髮會蓋住肩膀的公主不適合。
所有公主的頭則附 `dress-ice-crystal.jpeg` 來改，藍色洋裝和頭髮比較好分開。

換頭（換掉最後一句）：

> Edit this image. Change ONLY the hair and headwear. Keep the face, eyes, eyebrow position, nose, mouth, head size, neck, dress, body, hands, pose, position, camera and background exactly the same. Original design, not resembling any movie character. New character: Cinderella from the classic fairy tale, warm brown hair in a neat bun on top of the head, silver tiara, small pearl earrings. No hair touches the neck or shoulders.

換洋裝（換掉 `New outfit` 後面的文字）：

> Edit this image. Change ONLY the dress and shoes. Keep the head, face, hair, skin, neck, arms, hands, pose, body size, position, camera and background exactly the same. Short puffy sleeves of the same size, and a clear gap between the arms and the skirt. New outfit: a red and cream dress with small apple embroidery and a big bow at the waist.

閉眼睛（五官都一樣，一張就能讓所有公主眨眼）：

> Edit this image. Change ONLY the eyes: both eyes gently closed, with the same eyelashes. Keep everything else exactly the same.

## 角色

用第四步「換頭」的提示詞，換掉 `New character` 後面的文字。每個角色前面都加上 `from the classic fairy tale`，標「原創」的不用加。

### 第一批：遊戲裡已經有的 8 位

先畫這批。白雪公主就是底圖。

| 編號 | 角色 | New character | 之後的小任務 |
|---|---|---|---|
| cinderella | 灰姑娘 | warm brown hair in a neat bun, silver tiara, small pearl earrings | 趕在十二點前找到要穿戴的東西 |
| rapunzel | 萵苣姑娘 | very long golden hair in one thick braid that falls in front over one shoulder, decorated with small flowers | 答對一題，辮子放長一段 |
| sleeping-beauty | 睡美人 | long wavy strawberry-blonde hair behind the shoulders, rose flower crown | 輕輕叫醒森林的動物 |
| mermaid | 小美人魚 | long sea-green wavy hair behind the shoulders, shell and pearl tiara | 找回海底的寶物 |
| thumbelina | 拇指姑娘 | short light-brown curly hair, a big pink tulip hat | 幫花園找花和小蟲 |
| kaguya | 輝夜姬 | very long straight black hair behind the shoulders, crescent moon hairpin | 搭火箭回月亮 |
| star | 星星公主（原創） | an original star princess, lavender hair in two buns, gold star tiara | 把形狀放回天空 |

### 第二批：最有名的故事

孩子最可能在卡通裡看過的角色，建議接著畫。

| 編號 | 角色 | New character | 之後的小任務 |
|---|---|---|---|
| red-hood | 小紅帽 | brown hair in two short braids, a bright red hood worn on the head | 帶食物去看奶奶 |
| snow-queen | 冰雪女王 | long white-silver hair behind the shoulders, tall ice crystal crown, no change to the face | 收集雪花，數一數 |
| beauty | 美女（美女與野獸） | long chestnut hair half tied back with a ribbon, a red rose beside the ear | 幫野獸整理城堡裡的東西 |
| pea-princess | 豌豆公主 | messy ginger hair with a small gold crown, freckles | 床墊疊高高，數到十 |
| frog-princess | 青蛙王子裡的公主 | golden blonde bob hair, a small crown with a tiny green frog sitting on it | 幫青蛙找金球 |
| alice | 愛麗絲 | straight light-blonde hair with a black ribbon headband, curious big eyes | 跟著兔子找撲克牌的顏色 |
| jasmine-east | 阿拉丁裡的公主 | black hair in a long side braid in front of one shoulder, turquoise jewel on the forehead, warm tan skin | 從神燈找出寶物 |
| swan | 天鵝公主 | platinum hair in a ballet bun, white feather tiara | 教小天鵝跳舞 |

### 第三批：更多朋友

看孩子喜歡誰再加。

| 編號 | 角色 | New character | 之後的小任務 |
|---|---|---|---|
| gerda | 格爾達（冰雪女王） | two blonde braids behind the shoulders, a warm knitted hat with earflaps | 幫朋友找路 |
| dancing-princess | 十二個跳舞的公主 | curly red hair tied high with a satin ribbon, sparkling earrings | 找到成對的舞鞋 |
| goose-girl | 牧鵝姑娘 | long honey-blonde hair under a white headscarf, a daisy behind the ear | 數小鵝 |
| sugar-plum | 糖梅仙子（胡桃鉗） | pink cotton-candy hair in a high bun, a candy tiara | 分糖果，認顏色 |
| dorothy | 桃樂絲（綠野仙蹤） | dark brown hair in two pigtails with blue ribbons | 沿著黃磚路找朋友 |
| chang-e | 嫦娥 | black hair in an elegant ancient Chinese looped updo, golden flower hairpins | 和玉兔找月餅 |
| weaver-girl | 織女 | black hair in two looped buns with flowing pastel ribbons, a star hairpin | 幫喜鵲搭橋 |
| flower-fairy | 花仙子（原創） | an original flower fairy, mint-green wavy hair, a crown made of colorful flowers | 讓花園開滿花 |

## 洋裝

用第四步「換洋裝」的提示詞，換掉 `New outfit` 後面的文字。檔名前面加 `dress-`。

### 第一批：遊戲裡已經有的 18 件

| 編號 | 洋裝 | New outfit |
|---|---|---|
| apple | 蘋果 | a red and cream dress with small apple embroidery and a big bow |
| rose | 玫瑰 | a pink ball gown covered with rose petals |
| rainbow | 彩虹 | a tiered ruffle dress in soft rainbow colors |
| strawberry | 草莓 | a strawberry-themed pink and red puffy dress with a green collar |
| snowflake | 雪花 | a white and silver dress with snowflakes and a fluffy trim |
| gold | 金色 | a shining gold royal ball gown |
| lavender | 薰衣草 | a lavender purple dress with lace |
| butterfly | 蝴蝶 | a lilac dress with small butterfly decorations |
| cherry-blossom | 櫻花 | a kimono-inspired dress with cherry blossoms |
| ballet | 芭蕾 | a light-pink ballet tutu with ballet shoes |
| ocean | 海洋 | a turquoise dress with pearl and shell details and a wavy hem |
| cupcake | 蛋糕 | a cupcake-shaped dress with cream ruffles and sprinkles |
| sunflower | 向日葵 | a sunny yellow dress with sunflowers around the waist |
| forest | 森林 | a leaf-green dress with tiny flowers and vines |
| night-sky | 星空 | a midnight-blue ball gown with gold stars and moons |
| plum | 梅花 | a red and gold Chinese-style dress with plum blossoms |
| candy | 糖果 | a pastel candy-striped dress with lollipop buttons |
| star-beast | 星獸 | a light-blue dress with a fluffy collar and a yellow star on the front |

### 第二批：更多選擇

| 編號 | 洋裝 | New outfit |
|---|---|---|
| red-cape | 紅斗篷 | a white blouse dress with a red cape over the shoulders, no hood |
| ice-crystal | 冰晶 | an ice-blue gown with a sheer sparkling cape |
| unicorn | 獨角獸 | a white dress with pastel mane-like ruffles and a small unicorn badge |
| peacock | 孔雀 | an emerald and royal-blue gown with peacock feather patterns |
| swan-lake | 天鵝 | a white feather ballet gown |
| desert-jewel | 沙漠寶石 | a turquoise and gold two-tone long dress with jewel details |
| blueberry | 藍莓 | a blueberry-purple puffy dress with leaf ribbons |
| pajamas | 睡衣 | a cozy pink nightgown with clouds and fluffy slippers |
| raincoat | 雨衣 | a yellow raincoat dress with ducks and rain boots |
| school | 制服 | a navy pleated school dress with a red bow tie |
| christmas | 聖誕 | a red velvet dress with white fur trim and a green bow |
| halloween | 萬聖節 | an orange and purple dress with friendly pumpkins |

## 放進遊戲

圖放好後執行 `cd mobile && python scripts/cut-princess.py`，就會切好頭和洋裝，換掉遊戲裡的代替圖。
還沒有圖的洋裝，會先用冰藍色洋裝換顏色代替。

## 收圖前檢查

- 頭、脖子、腳的位置和底圖一樣。
- 頭髮沒有蓋住脖子；萵苣姑娘和阿拉丁的公主，辮子垂在身體前面是正常的。
- 手和身體有空隙，才能把手切開來揮手。
- 背景是乾淨的淺灰色，沒有文字或道具，頭飾和裙擺都沒有被切掉。
