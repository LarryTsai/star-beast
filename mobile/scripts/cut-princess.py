"""把 docs/20261215/princess 的公主圖切成頭、身體和手，並產生 mobile/src/princess/princessArt.ts。

    cd mobile && python scripts/cut-princess.py

檔名是編號：<公主>.jpeg 只取頭，dress-<洋裝>.jpeg 只取身體。所有圖的姿勢和位置都一樣，所以任意搭配。
還沒有圖的洋裝，先用 dress-ice-crystal 換顏色代替；圖放進來後重跑一次就會換掉。
需要 pillow、numpy、scipy。
"""
import io
import re
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "docs/20261215/princess"
OUT = ROOT / "public/princesses"
TS = ROOT / "mobile/src/princess/princessArt.ts"
# 原圖 1024x1024 放進 240x220 畫布：人物置中，腳踩在 y=208
SCALE = 0.2317
LEFT, TOP = 120 - 512 * SCALE, 208 - 956 * SCALE
PIXELS = 0.75

# 灰姑娘的頭髮盤起來，藍色洋裝最完整；所有洋裝都從她改，所有頭都用藍色洋裝改
REFERENCE = "cinderella"
SOURCE_OF = {"dress-ice-crystal": REFERENCE, "snow-white": "dress-ice-crystal"}
# 閉眼睛的範圍；所有公主的五官都在同一個位置，共用一張
EYES = [(437, 384, 58, 50), (590, 384, 58, 50)]
# 下巴的曲線；這條線以上全部是頭，以下只有頭髮
CHIN_X = [380, 404, 440, 480, 525, 570, 605, 640, 664]
CHIN_Y = [470, 488, 502, 509, 512, 509, 502, 488, 470]
# 裙擺的曲線；這條線以下只留鞋子，其他是影子
HEM_X = [262, 280, 300, 332, 394, 455, 519, 583, 643, 699, 730, 752, 768]
HEM_Y = [840, 852, 868, 885, 904, 914, 919, 914, 904, 885, 868, 852, 840]
SHOES = [(455, 890, 47, 54), (576, 890, 43, 54)]
LEGS = [(418, 496), (536, 612)]
# 比較短的裙子，裙擺往上移多少；新增短裙時補在這裡
SHORTER = {"dress-apple": 50, "dress-strawberry": 54, "dress-ballet": 54, "dress-pajamas": 32, "dress-raincoat": 52, "dress-school": 14}
# 顏色鮮豔、會染到旁邊影子的洋裝，多清一次邊緣；淺色洋裝不能放進來，會被咬掉
VIVID = {"dress-plum", "dress-ocean", "dress-night-sky", "dress-sunflower", "dress-cupcake", "dress-ballet",
         "dress-christmas", "dress-unicorn", "dress-peacock", "dress-candy", "dress-red-cape", "dress-halloween",
         "dress-butterfly", "dress-cherry-blossom", "dress-forest", "dress-desert-jewel", "dress-swan-lake",
         "dress-blueberry", "dress-pajamas", "dress-raincoat", "dress-school"}
# 淺色洋裝只清腰旁邊，不清裙擺
PALE = {"dress-lavender", "dress-star-beast"}
# 袖口比較長，會蓋到手；用袖口的顏色把它和手分開
LONG_CUFFS = {"dress-christmas": "gold", "dress-school": "navy"}
# 裙子下面的影子偏藍，不能只清偏黃的影子
COOL_SHADOW = {"dress-swan-lake"}
# 布的顏色反射在手臂邊緣，手臂旁邊要多拿掉幾點
GLOWING = {"dress-pajamas": 15, "dress-raincoat": 15}
# 腰旁邊的背景染色特別重的洋裝，彩度低於這個數字都當背景
WAIST_TINT = {"dress-christmas": 84, "dress-lavender": 17, "dress-star-beast": 17,
              "dress-pajamas": 68, "dress-raincoat": 80}
# 白色洋裝和灰色背景太像，分不出來，用手描外框
OUTLINES = {
    "dress-snowflake": [
        (428, 500), (405, 504), (378, 515), (363, 537), (359, 560), (364, 580), (360, 586), (382, 610), (407, 622),
        (424, 611), (425, 627), (405, 635), (385, 655), (365, 677), (348, 705), (330, 740), (316, 770), (310, 782),
        (296, 786), (285, 802), (284, 820), (293, 839), (315, 855), (355, 875), (405, 890), (412, 900), (408, 925),
        (418, 939), (455, 943), (490, 937), (499, 925), (499, 902), (524, 902), (525, 925), (535, 938), (570, 943),
        (607, 937), (614, 922), (612, 892), (665, 877), (705, 857), (732, 835), (741, 812), (739, 796), (727, 781),
        (712, 777), (700, 740), (687, 710), (665, 680), (640, 650), (622, 631), (601, 625), (601, 611), (618, 622),
        (640, 610), (667, 585), (662, 577), (665, 557), (660, 535), (645, 515), (620, 504), (596, 500),
    ],
}
# 袖口中間，也是手轉動的軸心
ELBOW = {"L": (386, 603), "R": (640, 603)}
STAND_IN = {
    "apple": "#e2434f", "rose": "#ff9dbd", "rainbow": "#ffd166", "strawberry": "#ff6f86", "snowflake": "#e6f3ff",
    "gold": "#f5c542", "lavender": "#b99bea", "butterfly": "#cfa8f0", "cherry-blossom": "#ffc7d9", "ballet": "#ffb3cf",
    "ocean": "#3fb9c6", "cupcake": "#f7c6a3", "sunflower": "#ffd84d", "forest": "#69b36c", "night-sky": "#4350a8",
    "plum": "#c92f3d", "candy": "#8fd8ea", "star-beast": "#8ec8f5", "red-cape": "#d62839", "unicorn": "#efe0ff",
    "peacock": "#0f8b8d", "swan-lake": "#fbfbff", "desert-jewel": "#20b2aa", "blueberry": "#6a5acd", "pajamas": "#ffd1e0",
    "raincoat": "#ffd93b", "school": "#3d4f94", "christmas": "#c62828", "halloween": "#f58a2c",
}

YY, XX = np.mgrid[0:1024, 0:1024]
CHIN = np.interp(XX[0], CHIN_X, CHIN_Y)


def floor(shorter):
    """裙子下面，扣掉腿和鞋子"""
    ground = YY > np.interp(XX[0], HEM_X, HEM_Y) + 1 - shorter
    for x, y, rx, ry in SHOES:
        ground &= ((XX - x) / rx) ** 2 + ((YY - y) / ry) ** 2 > 1
    for x0, x1 in LEGS:
        ground &= ~((XX > x0) & (XX < x1) & (YY < 890))
    return ground


def read(name):
    name = SOURCE_OF.get(name, name)
    path = next(p for p in SOURCE.iterdir() if p.stem == name)
    return np.asarray(Image.open(path).convert("RGB").resize((1024, 1024), Image.LANCZOS)).astype(float)


def largest(mask):
    labels, count = nd.label(mask)
    return labels == 1 + np.argmax(nd.sum(mask, labels, range(1, count + 1))) if count else mask


def figure(image, name=""):
    """和灰色背景分開；背景和影子幾乎沒有顏色，所以看彩度和很暗的地方"""
    if name in OUTLINES:
        drawn = Image.new("1", (1024, 1024))
        ImageDraw.Draw(drawn).polygon(OUTLINES[name], fill=1)
        return np.asarray(drawn)
    smooth = nd.gaussian_filter(image, (1, 1, 0))
    light = smooth.mean(2)
    mask = (smooth.max(2) - smooth.min(2) > 8) | (light < 120)
    # 頭和身體可能沒有連在一起，只丟掉零碎的雜點
    labels, count = nd.label(nd.binary_opening(mask & ~floor(SHORTER.get(name, 0)), iterations=2))
    sizes = nd.sum(labels > 0, labels, range(1, count + 1))
    mask = np.isin(labels, 1 + np.where(np.array(sizes) > 1500)[0])
    whole = nd.binary_fill_holes(nd.binary_closing(mask, iterations=2))
    # 頭飾中間的空隙看得到背景，不能補起來
    gaps = nd.binary_opening(whole & ~mask & ((YY < 200) | ((YY < 330) & (np.abs(XX - 512) > 150))) & (np.abs(light - 220) < 9), iterations=2)
    return whole & ~gaps


def is_skin(image):
    r, g, b = image[..., 0], image[..., 1], image[..., 2]
    return (r - b > 18) & (r > 150) & (r - g < 75) & (r - b < 110)


def layer(image, mask, soften=1.0):
    """邊緣往內收一點，顏色從裡面補，才不會有灰邊"""
    inside = nd.binary_erosion(mask, iterations=5)
    if inside.any():
        near = nd.distance_transform_edt(~inside, return_distances=False, return_indices=True)
        image = np.where(inside[..., None], image, image[near[0], near[1]])
    alpha = nd.gaussian_filter(nd.binary_erosion(mask, iterations=2).astype(float), soften)
    return np.dstack([image, alpha * 255])


def write(path, data):
    """沒變就不寫；Windows 上檔案可能剛好被別的程式開著，等一下再試"""
    if path.exists() and path.read_bytes() == data:
        return
    for attempt in range(5):
        try:
            path.write_bytes(data)
            return
        except OSError:
            if attempt == 4:
                raise
            time.sleep(1)


def save(name, pixels):
    ys, xs = np.where(pixels[..., 3] > 4)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cut = Image.fromarray(np.clip(pixels[y0:y1, x0:x1], 0, 255).astype("uint8"), "RGBA")
    cut = cut.resize((round((x1 - x0) * PIXELS), round((y1 - y0) * PIXELS)), Image.LANCZOS)
    data = io.BytesIO()
    cut.save(data, "WEBP", quality=86, method=4)
    write(OUT / f"{name}.webp", data.getvalue())
    return [round(float(v), 2) for v in (LEFT + x0 * SCALE, TOP + y0 * SCALE, (x1 - x0) * SCALE, (y1 - y0) * SCALE)]


def arm_mask(image, side):
    """袖口以下的皮膚"""
    ex, ey = ELBOW[side]
    outward = -1 if side == "L" else 1
    below = (YY - ey) * 0.85 + (XX - ex) * outward * 0.5 > -14
    region = below & ((XX - ex) * outward > -60) & (YY < 730)
    return largest(nd.binary_opening(is_skin(image) & region, iterations=1))


def cut_arm(image, side):
    mask = arm_mask(image, side)
    ex, ey = ELBOW[side]
    # 手臂往袖子裡多畫一段，抬起來時才不會斷掉
    cap = (XX - ex) ** 2 + (YY - ey) ** 2 < 25**2
    return layer(fill(image, nd.binary_erosion(mask, iterations=4)), nd.binary_closing(mask | cap, iterations=4))


def fill(image, known):
    near = nd.distance_transform_edt(~known, return_distances=False, return_indices=True)
    return image[near[0], near[1]]


def tinted_paper(image, mask, tint=34, clean_hem=True, cool=False):
    """洋裝的顏色會染到旁邊的背景和影子；從外面往裡走，把還是灰灰的地方拿掉。
    只看腰和裙擺，中間的白色花邊不能動"""
    smooth = nd.gaussian_filter(image, (1, 1, 0))
    light = smooth.mean(2)
    color = smooth.max(2) - smooth.min(2)
    # 海洋洋裝的淺綠波浪從 690 開始，偏藍綠的不算背景
    warm = smooth[..., 2] < smooth[..., 0] + 10
    waist = (YY > 590) & (YY < 745) & (color < tint) & (light > 150) & (warm | (YY < 690))
    hem = (YY > 825) & (color < np.where(YY > 890, 36, 21)) & (light > 105) & (warm | cool)
    paper = waist | hem if clean_hem else waist
    return nd.binary_propagation(~mask, mask=~mask | paper) & mask


def cut_body(image, arms, reference, name=""):
    """拿掉頭和手；被手擋住的裙子用旁邊的顏色補"""
    everything = figure(image, name)
    head = YY < CHIN + 4
    hidden = nd.binary_dilation(arms, iterations=3)
    if name in VIVID | PALE:
        # 手臂的邊緣有陰影，要多拿掉一點；袖子不能動
        hidden |= nd.binary_dilation(arms, iterations=GLOWING.get(name, 9)) & (YY > 632)
        if name in LONG_CUFFS:
            # 金色袖口比皮膚黃很多；深藍色袖口藍比紅多
            smooth = nd.gaussian_filter(image, (1.5, 1.5, 0))
            yellow = smooth[..., 0] - smooth[..., 2]
            cuff = (yellow > 85 if LONG_CUFFS[name] == "gold" else yellow < -20) & (YY < 665)
            hidden &= ~nd.binary_opening(cuff, iterations=2)
        everything = everything & ~tinted_paper(image, everything & ~hidden, WAIST_TINT.get(name, 34), name not in PALE, name in COOL_SHADOW)
    dress = largest(nd.binary_opening(everything & ~head & ~hidden, iterations=2))
    # 裙子被手擋住的地方：用上面的腰和下面的裙擺連成線
    whole = dress.copy()
    rows = np.arange(672 if name in LONG_CUFFS else 620, 760)
    for outward in (-1, 1):
        # 從中間往外走到第一個不是裙子的地方
        edge = np.array([512 + outward * (np.argmin(dress[y, 512::outward]) - 1) for y in rows])
        touching = [hidden[y, x + 1 : x + 8].any() if outward > 0 else hidden[y, x - 7 : x].any() for y, x in zip(rows, edge)]
        blocked = nd.binary_dilation(np.array(touching), iterations=4)
        blocked[0] = False
        if not blocked.any() or blocked.all():
            continue
        edge = np.interp(rows, rows[~blocked], edge[~blocked])
        for y, x in zip(rows[blocked], edge[blocked]):
            whole[y, slice(int(x), 480) if outward < 0 else slice(544, int(x) + 1)] = True
    # 脖子往上多畫一段，頭歪一邊時才不會斷掉；領子可能蓋住脖子，所以顏色一律用底圖的
    neck = (np.abs(XX - 514) < 46) & (YY > 455) & (YY < 530) & ~dress
    skin = is_skin(reference) & (YY > 522) & (YY < 545) & (np.abs(XX - 514) < 40)
    painted = np.where(dress[..., None], image, fill(image, nd.binary_erosion(dress, iterations=3)))
    painted = np.where(neck[..., None], fill(reference, skin), painted)
    return layer(painted, whole | neck)


def neck_of(reference):
    skin = is_skin(reference) & (YY > CHIN) & (YY < 560) & (np.abs(XX - 514) < 62)
    return nd.binary_dilation(skin, iterations=2) | ((np.abs(XX - 514) < 46) & (YY > 455) & (YY < 530))


def recolor(body, skin, color):
    """保留布料的明暗，換成別的顏色"""
    target = np.array([int(color[i : i + 2], 16) for i in (1, 3, 5)], float)
    light = body[..., :3].mean(2)
    middle = np.median(light[(body[..., 3] > 200) & ~skin])
    ratio = (light / middle)[..., None]
    cloth = np.where(ratio < 1, target * ratio**1.3, target + (255 - target) * np.clip((ratio - 1) * 2.2, 0, 1))
    out = body.copy()
    out[..., :3] = np.where(skin[..., None], body[..., :3], cloth)
    return out


def cut_head(image, body_image):
    everything = figure(image)
    above = YY < CHIN
    # 和底圖不同、又不是藍色洋裝的地方，就是垂下來的頭髮
    smooth = nd.gaussian_filter(image, (1, 1, 0))
    # 洋裝是淺藍色；小美人魚的綠色頭髮綠比藍多，洋裝連陰影都是藍比綠多
    blue = (smooth[..., 1] > smooth[..., 0] + 6) & (smooth[..., 2] > smooth[..., 1] - 2)
    hair = (np.abs(smooth - nd.gaussian_filter(body_image, (1, 1, 0))).sum(2) > 24) & ~blue & everything
    hair = nd.binary_fill_holes(nd.binary_opening(hair, iterations=2))
    hair = nd.binary_closing(hair & ~above & (YY < 830), iterations=3)
    mask = largest(nd.binary_opening((everything & above) | hair, iterations=2))
    return layer(image, mask)


def cut_eyes(closed, opened):
    near = np.min([((XX - x) / rx) ** 2 + ((YY - y) / ry) ** 2 for x, y, rx, ry in EYES], axis=0)
    # 只蓋住張開和閉上不一樣的地方，邊緣慢慢變淡
    changed = nd.binary_dilation(np.abs(closed - opened).sum(2) > 40, iterations=5) & (near < 1)
    return np.dstack([closed, nd.gaussian_filter(changed.astype(float), 2.5) * 255])


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    names = sorted(p.stem for p in SOURCE.iterdir() if re.fullmatch(r"[a-z-]+", p.stem))
    reference = read(REFERENCE)
    eyes = save("eyes-closed", cut_eyes(read("eyes-closed"), np.asarray(Image.open(SOURCE / "snow-white.jpeg").convert("RGB"), float)))
    boxes = {"arms": {}, "heads": {}, "bodies": {}}
    arms = np.zeros((1024, 1024), bool)
    for side in "LR":
        arms |= arm_mask(reference, side)
        boxes["arms"][side] = (f"arm-{side.lower()}", save(f"arm-{side.lower()}", cut_arm(reference, side)))
    body, skin = cut_body(reference, arms, reference), neck_of(reference)
    for dress, color in STAND_IN.items():
        if f"dress-{dress}" not in names:
            boxes["bodies"][dress] = (f"dress-{dress}", save(f"dress-{dress}", recolor(body, skin, color)))
    for name in names:
        if name.startswith("dress-"):
            boxes["bodies"][name[6:]] = (name, save(name, cut_body(read(name), arms, reference, name)))
        elif name != "eyes-closed":
            boxes["heads"][name] = (name, save(name, cut_head(read(name), reference)))

    drawn = sorted(n[6:] for n in names if n.startswith("dress-"))
    lines = [
        "// 由 scripts/cut-princess.py 產生，不要手動修改",
        'import type { ImageSourcePropType } from "react-native";',
        'import type { Box } from "../creature/Part";',
        "",
        "export interface Piece {",
        "  source: ImageSourcePropType;",
        "  /** 在 240x220 畫布上的位置 */",
        "  box: Box;",
        "}",
        "",
    ]
    for title, group in (("ARMS", "arms"), ("HEADS", "heads"), ("BODIES", "bodies")):
        kind = "{ L: Piece; R: Piece }" if group == "arms" else "Record<string, Piece>"
        lines.append(f"export const {title}: {kind} = {{")
        for name, (file, box) in boxes[group].items():
            label = name if re.fullmatch(r"\w+", name) else f'"{name}"'
            lines.append(f'  {label}: {{ source: require("../../../public/princesses/{file}.webp"), box: {box} }},')
        lines += ["};", ""]
    lines += ["/** 閉上的眼睛，蓋在任何一位公主臉上 */", f'export const EYES_CLOSED: Piece = {{ source: require("../../../public/princesses/eyes-closed.webp"), box: {eyes} }};', ""]
    lines.append("/** 已經有正式圖的洋裝；其他的是換顏色代替，畫面會加上圖案 */")
    lines.append(f"export const DRAWN: ReadonlySet<string> = new Set([{', '.join(chr(34) + d + chr(34) for d in drawn)}]);")
    TS.write_text("\n".join(lines) + "\n", encoding="utf8", newline="\n")


main()
