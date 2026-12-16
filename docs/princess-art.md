# 公主衣櫥：角色圖和提示詞

## 做法

所有公主共用同一個姿勢。程式把「頭和頭髮」跟「身體和洋裝」分開，任何公主都能穿任何洋裝。
8 位公主加 20 件洋裝只要畫 28 張圖，就有 160 種搭配。

所以最重要的是**姿勢、大小、位置每張都一樣**。先做出一張滿意的底圖，其他都用 Gemini 的改圖功能，
附上底圖，只改頭或只改洋裝。

造型依照原本的童話設計，不要模仿動畫電影的公主（例如黃裙配藍色上衣的白雪公主）。

## 第一步：底圖（白雪公主）

附上立體星光獸的參考圖，貼上：

> Create a cute 3D plush-toy style princess doll in the same soft, rounded, high-quality toy rendering style as the reference image. Original design, not resembling any movie character. Snow White from the classic fairy tale: short wavy black hair, red ribbon headband with a small gold tiara, fair skin, rosy cheeks, big friendly eyes, gentle smile. Chibi proportions, head about 40% of total height. Full body, facing straight forward, standing upright, perfectly symmetrical pose, arms slightly away from the body, hands open. The neck is clearly visible and not covered by hair. Plain knee-length white dress with short sleeves, white shoes. Plain solid light gray background, no shadow, no text, no props, nothing cropped. Square image.

## 第二步：試一件洋裝

附上剛做好的底圖，貼上：

> Edit this image. Change ONLY the dress and shoes. Keep the head, face, hair, skin, neck, hands, pose, body size, position, camera and background exactly the same. New outfit: a floor-length ice-blue ball gown with sparkly star patterns, puffy short sleeves and a wide skirt. The neck stays clearly visible.

## 第三步：試一位公主

附上底圖，貼上：

> Edit this image. Change ONLY the head: face, hair and headwear. Keep the dress, body, neck, hands, pose, size, position, camera and background exactly the same. Original design, not resembling any movie character. New character: Rapunzel from the classic fairy tale, with very long golden hair in one thick braid that falls in front over one shoulder, decorated with small flowers.

**先做到這裡就好。** 這三張的位置對得起來，才大量做後面的。

## 其他公主

用第三步的提示詞，換掉 `New character` 後面的文字：

| 公主 | New character |
|---|---|
| 灰姑娘 | Cinderella from the classic fairy tale, warm brown hair in a neat bun, silver tiara, small pearl earrings |
| 睡美人 | Sleeping Beauty from the classic fairy tale, long wavy strawberry-blonde hair behind the shoulders, rose flower crown |
| 小美人魚 | The Little Mermaid from the classic fairy tale, long sea-green wavy hair behind the shoulders, shell and pearl tiara |
| 拇指姑娘 | Thumbelina, short light-brown curly hair, a big pink tulip hat |
| 輝夜姬 | Princess Kaguya from the Japanese folk tale, very long straight black hair behind the shoulders, crescent moon hairpin |
| 星星公主 | an original star princess, lavender hair in two buns, gold star tiara |

## 洋裝

用第二步的提示詞，換掉 `New outfit` 後面的文字：

| 洋裝 | New outfit |
|---|---|
| 蘋果 | a red and cream dress with small apple embroidery and a big bow |
| 玫瑰 | a pink ball gown covered with rose petals |
| 彩虹 | a tiered ruffle dress in soft rainbow colors |
| 星空 | a midnight-blue ball gown with gold stars and moons |
| 向日葵 | a sunny yellow dress with sunflowers around the waist |
| 草莓 | a strawberry-themed pink and red puffy dress with green collar |
| 海洋 | a turquoise dress with pearl and shell details and a wavy hem |
| 蝴蝶 | a lilac dress with small butterfly decorations |
| 雪花 | a white and silver dress with snowflakes and a fluffy trim |
| 蛋糕 | a cupcake-shaped dress with cream ruffles and sprinkles |
| 森林 | a leaf-green dress with tiny flowers and vines |
| 芭蕾 | a light-pink ballet tutu with ballet shoes |
| 糖果 | a pastel candy-striped dress with lollipop buttons |
| 金色 | a shining gold royal ball gown |
| 薰衣草 | a lavender purple dress with lace |
| 櫻花 | a kimono-inspired dress with cherry blossoms |
| 旗袍 | a red and gold Chinese-style dress with plum blossoms |
| 聖誕 | a red velvet dress with white fur trim and a green bow |
| 萬聖節 | an orange and purple dress with friendly pumpkins |
| 星獸 | a light-blue dress with a fluffy collar and a yellow star on the front |
