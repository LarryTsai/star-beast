"""把小星獸定稿圖拆成分層圖。在專案根目錄執行：python docs/creature-preview/slice_starter.py

需要 pillow、numpy、scipy。輸出到 public/creatures/starter/。
"""
import base64
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / "docs/star_spirit_character_variations/a_clean_crisp_chibi_anime_illustration_a_cute_bl.png"
FACES = ROOT / "docs/star_spirit_expression_pack"
# 平面版已改為立體版，輸出到預覽資料夾保留，不再覆蓋遊戲用的圖
OUT = ROOT / "docs/creature-preview/flat-starter"


def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(float)


def polygon(points):
    im = Image.new("L", (W, H))
    ImageDraw.Draw(im).polygon(points, fill=255)
    return np.asarray(im) > 0


def near(mask):
    """每個像素到 mask 的距離，以及最近的 mask 像素座標"""
    return nd.distance_transform_edt(~mask, return_indices=True)


img = load(BASE)
H, W, _ = img.shape
yy, xx = np.mgrid[:H, :W]

# 去背：從左上角連通的近白色區域才算背景，奶油色肚子不受影響
white, _ = nd.label(img.min(2) > 236)
bg = white == white[0, 0]
fg = ~bg

# 輪廓外緣有混到白色，換回內側顏色並改用透明度表示
depth = nd.distance_transform_edt(fg)
_, (iy, ix) = near(depth >= 4)
inner = img[iy, ix]
bg_color = np.median(img[bg], axis=0)
edge = fg & (depth < 4)
ratio = np.linalg.norm(img - bg_color, axis=2) / np.maximum(np.linalg.norm(inner - bg_color, axis=2), 1)
alpha = np.where(edge, np.clip(ratio, 0, 1), fg.astype(float))
color = np.where(edge[..., None], inner, img)

# 用深色線稿把圖分區，再用代表點找出各部位
regions, _ = nd.label(img @ [0.299, 0.587, 0.114] >= 125)
at = lambda x, y: regions == regions[y, x]
right_ear_split = [(690, 0), (690, 225), (722, 246), (768, 268), (808, 291), (850, 331), (886, 385), (908, 440), (918, 476), (1010, 476), (1010, 0)]
# 左右耳接縫不完全對稱，左側另外描
left_ear_split = [(405, 0), (405, 225), (370, 246), (324, 268), (284, 291), (242, 331), (206, 385), (184, 440), (173, 476), (80, 476), (80, 0)]
crown = at(560, 250)
head_all = at(590, 450) | at(220, 220) | at(880, 220) | (fg & (yy > 425) & (yy < 650) & (xx > 255) & (xx < 830))
ear_l = head_all & polygon(left_ear_split)
ear_r = head_all & polygon(right_ear_split)
tail_zone = fg & (xx > 805) & (yy > 660) & ((xx > 930) | (yy > 965))
tail_zone &= ~at(850, 890) & ~at(590, 450)
tail_zone &= ~((xx < 946) & (yy < 700))  # 右臉頰毛尖
orange = (img[..., 0] - img[..., 2] > 45) & (img[..., 0] > 200)
tip = nd.binary_fill_holes(nd.binary_opening(orange & tail_zone & (xx > 930) & (yy < 860), iterations=2))
seeds = {
    "tail": tail_zone & ~nd.binary_dilation(tip, iterations=9),
    "tailStar": tip,
    "armL": at(300, 850),
    "armR": at(790, 850),
    "body": at(350, 1000),
    "earL": ear_l,
    "earR": ear_r,
    "head": head_all & ~ear_l & ~ear_r,
    "crown": crown,
}
ORDER = list(seeds)  # 由後到前
# 兩部位共用的線歸前面的部位
BONUS = {"tail": 0, "tailStar": 6, "armL": 0, "armR": 0, "body": 8, "earL": 10, "earR": 10, "head": 18, "crown": 28}
score = np.stack([np.where(seeds[n], -1000, near(seeds[n])[0] - BONUS[n]) for n in ORDER])
owner = np.where(fg, score.argmin(0), -1)
owner[tail_zone & (yy < 848) & (owner == 0)] = ORDER.index("tailStar")
owner[np.isin(owner, [0, 1]) & (yy < 965) & ((xx < 930) | (xx < 946) & (yy < 700))] = ORDER.index("head")
# 耳朵與頭的接縫依描線決定，不看距離
for name, split in (("earL", left_ear_split), ("earR", right_ear_split)):
    zone = polygon(split)
    i_ear, i_head = ORDER.index(name), ORDER.index("head")
    owner[(owner == i_head) & zone] = i_ear
    owner[(owner == i_ear) & ~zone] = i_head



def disc(x, y, r):
    return (xx - x) ** 2 + (yy - y) ** 2 < r * r


def box(x0, y0, x1, y1):
    return (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)


# 各部位可以往前方部位底下延伸的範圍；限制範圍才不會在轉動時從旁邊露出來
UNDER = {
    "tail": box(765, 1030, 830, 1112) | box(1005, 815, 1075, 862),
    "armL": disc(418, 815, 44),
    "armR": disc(676, 815, 44),
    "body": box(385, 780, 705, 900),
    "earL": box(170, 235, 345, 472) | box(340, 175, 440, 290),
    "earR": box(750, 235, 925, 472) | box(655, 175, 755, 290),
    "head": crown | box(370, 170, 740, 390),
}
REACH = {"earL": 34, "earR": 34, "tail": 34}
PIVOT = {
    "tail": (800, 1070), "tailStar": (1042, 845), "armL": (400, 815), "armR": (692, 815),
    "body": (545, 1262), "earL": (285, 350), "earR": (807, 350), "head": (547, 800),
    "crown": (553, 290), "bellyStar": (548, 980),
}



def cover_edge(cover):
    return nd.distance_transform_edt(~cover) < 3


OUT.mkdir(parents=True, exist_ok=True)
rig = {"width": W, "height": H, "layers": {}}


def save(name, rgb, a):
    ys, xs = np.where(a > 0.004)
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    rgba = np.dstack([rgb, a * 255])[y0:y1, x0:x1].round().clip(0, 255).astype("uint8")
    Image.fromarray(rgba, "RGBA").save(OUT / f"{name}.webp", quality=92, method=6)
    rig["layers"][name] = {"x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "pivot": PIVOT.get(name, PIVOT["head"])}


for i, name in enumerate(ORDER):
    mask = owner == i
    rgb, a = color.copy(), np.where(mask, alpha, 0)
    if name in UNDER:
        cover = (owner > i) & ~mask
        # 緊貼接縫的像素混到前方的線，不拿來當補色來源
        clean = mask & (nd.distance_transform_edt(~cover) > 5)
        if name.startswith("arm"):
            clean &= color[..., 0] > 100  # 手臂根部只補藍色，不延伸線稿
        dist, (sy, sx) = near(clean)
        touching = near(mask)[0] < 3
        hidden = cover & (UNDER[name] & (dist < REACH.get(name, 140)) & (depth > 4) | touching)
        fill = hidden | (mask & cover_edge(cover))
        rgb[fill] = color[sy, sx][fill]
        a = np.where(hidden, 1.0, a)
    save(name, rgb, a)

# 肚子的星星：疊在身體上，用來發光
belly = orange & (xx > 470) & (xx < 626) & (yy > 900) & (yy < 1050)
belly = nd.binary_fill_holes(nd.binary_opening(belly, iterations=2))
save("bellyStar", color, nd.gaussian_filter(belly.astype(float), 0.8))

# 表情：只換有改變的眼睛和嘴巴，並把周圍底色校正到跟定稿一致
face_zone = box(255, 417, 833, 640) | box(470, 590, 626, 735)


def load_face(file):
    rgb = load(FACES / file)
    diff = nd.gaussian_filter(np.abs(rgb - img).max(2), 1.5)
    changed = nd.binary_opening(diff > 22, iterations=2) & face_zone
    changed = nd.binary_dilation(changed, iterations=12) & face_zone
    weight = (face_zone & ~changed).astype(float)
    total = nd.gaussian_filter(weight, 22) + 1e-4
    shift = np.dstack([nd.gaussian_filter((img - rgb)[..., c] * weight, 22) / total for c in range(3)])
    return rgb + shift, nd.gaussian_filter(changed.astype(float), 3)


laugh, laugh_mask = load_face("01_happy_laugh.png")
mouth = np.zeros((H, W))
mouth[590:728, 474:622] = 1
mouth = nd.gaussian_filter(mouth, 4)[..., None]
faces = {
    "faceBlink": (laugh, laugh_mask * (1 - mouth[..., 0])),
    "faceLaugh": (laugh, laugh_mask),
    "faceSurprised": load_face("02_surprised.png"),
    "faceThinking": load_face("03_thinking.png"),
    "faceYawn": load_face("04_yawning.png"),
}
for name, (rgb, a) in faces.items():
    save(name, rgb, a)

(OUT / "rig.json").write_text(json.dumps(rig, indent=2), encoding="utf-8")

# 預覽頁內嵌座標和圖片，單一檔案就能開
here = Path(__file__).parent / "flat-starter"
page = (Path(__file__).parent / "template-flat.html").read_text(encoding="utf-8")
images = {n: "data:image/webp;base64," + base64.b64encode((OUT / f"{n}.webp").read_bytes()).decode() for n in rig["layers"]}
page = page.replace("/*RIG*/", json.dumps(rig)).replace("/*IMAGES*/", json.dumps(images))
(here / "index.html").write_text(page, encoding="utf-8")
