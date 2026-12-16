"""把 docs/20261215/princess 的公主圖切成頭、身體和手，並產生 mobile/src/princess/princessArt.ts。

    cd mobile && python scripts/cut-princess.py

檔名是編號：<公主>.jpeg 只取頭，dress-<洋裝>.jpeg 只取身體。所有圖的姿勢和位置都一樣，所以任意搭配。
還沒有圖的洋裝，先用 dress-ice-crystal 換顏色代替；圖放進來後重跑一次就會換掉。
需要 pillow、numpy、scipy。
"""
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "docs/20261215/princess"
OUT = ROOT / "public/princesses"
TS = ROOT / "mobile/src/princess/princessArt.ts"
# 原圖 1024x1024 放進 240x220 畫布：人物置中，腳踩在 y=208
SCALE = 0.2317
LEFT, TOP = 120 - 512 * SCALE, 208 - 956 * SCALE
PIXELS = 0.75

BODY_REFERENCE = "dress-ice-crystal"
# 下巴的曲線；這條線以上全部是頭，以下只有頭髮
CHIN_X = [380, 404, 440, 480, 525, 570, 605, 640, 664]
CHIN_Y = [470, 488, 502, 509, 512, 509, 502, 488, 470]
# 裙擺的曲線；這條線以下只留鞋子，其他是影子
HEM_X = [262, 280, 300, 332, 394, 455, 519, 583, 643, 699, 730, 752, 768]
HEM_Y = [840, 852, 868, 885, 904, 914, 919, 914, 904, 885, 868, 852, 840]
SHOES = [(455, 890, 47, 54), (576, 890, 43, 54)]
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
GROUND = YY > np.interp(XX[0], HEM_X, HEM_Y) + 1
for _x, _y, _rx, _ry in SHOES:
    GROUND &= ((XX - _x) / _rx) ** 2 + ((YY - _y) / _ry) ** 2 > 1


def read(name):
    path = next(p for p in SOURCE.iterdir() if p.stem == name)
    return np.asarray(Image.open(path).convert("RGB").resize((1024, 1024), Image.LANCZOS)).astype(float)


def largest(mask):
    labels, count = nd.label(mask)
    return labels == 1 + np.argmax(nd.sum(mask, labels, range(1, count + 1))) if count else mask


def figure(image):
    """和灰色背景分開；背景和影子幾乎沒有顏色，所以看彩度、很暗或很亮的地方"""
    smooth = nd.gaussian_filter(image, (1.2, 1.2, 0))
    light = smooth.mean(2)
    mask = (smooth.max(2) - smooth.min(2) > 6) | (light < 120) | (light > 234)
    mask = largest(nd.binary_opening(mask & ~GROUND, iterations=2))
    whole = nd.binary_fill_holes(nd.binary_closing(mask, iterations=2))
    # 頭飾中間的空隙看得到背景，不能補起來
    gaps = nd.binary_opening(whole & ~mask & (YY < 200) & (np.abs(light - 220) < 9), iterations=2)
    return whole & ~gaps


def is_skin(image):
    r, g, b = image[..., 0], image[..., 1], image[..., 2]
    return (r - b > 18) & (r > 150) & (r - g < 75) & (r - b < 110)


def layer(image, mask, soften=1.0):
    """邊緣往內收一點，顏色從裡面補，才不會有灰邊"""
    inside = nd.binary_erosion(mask, iterations=2)
    if inside.any():
        near = nd.distance_transform_edt(~inside, return_distances=False, return_indices=True)
        image = np.where(inside[..., None], image, image[near[0], near[1]])
    alpha = nd.gaussian_filter(nd.binary_erosion(mask, iterations=1).astype(float), soften)
    return np.dstack([image, alpha * 255])


def save(name, pixels):
    ys, xs = np.where(pixels[..., 3] > 4)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cut = Image.fromarray(np.clip(pixels[y0:y1, x0:x1], 0, 255).astype("uint8"), "RGBA")
    cut = cut.resize((round((x1 - x0) * PIXELS), round((y1 - y0) * PIXELS)), Image.LANCZOS)
    cut.save(OUT / f"{name}.webp", quality=86, method=6)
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


def cut_body(image, arms):
    """拿掉頭和手；被頭髮蓋住的肩膀、被手擋住的裙子用旁邊的顏色補"""
    everything = figure(image)
    dark = nd.binary_dilation(image.max(2) < 85, iterations=3) & (YY < 540)
    head = (YY < CHIN + 4) | dark
    hidden = nd.binary_dilation(arms, iterations=3)
    dress = largest(nd.binary_opening(everything & ~head & ~hidden, iterations=2))
    # 裙子被手擋住的地方：用上面的腰和下面的裙擺連成線
    whole = dress.copy()
    rows = np.arange(620, 760)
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
    # 脖子往上多畫一段，頭歪一邊時才不會斷掉
    neck = (np.abs(XX - 514) < 46) & (YY > 455) & (YY < 530)
    skin = dress & is_skin(image) & (YY < 560) & (np.abs(XX - 514) < 62)
    painted = np.where(neck[..., None] & ~dress[..., None], fill(image, skin), np.where(dress[..., None], image, fill(image, nd.binary_erosion(dress, iterations=3))))
    return layer(painted, whole | neck), nd.binary_dilation(skin, iterations=2) | (neck & ~dress)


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
    if np.abs(image - body_image).mean() < 12 and (image[300:500, 280:340].max(2) < 85).mean() > 0.3:
        hair = image.max(2) < 85
    else:
        # 和底圖不同、又不是藍色洋裝的地方，就是垂下來的頭髮；頭都是用藍色洋裝那張圖改的
        smooth = nd.gaussian_filter(image, (1, 1, 0))
        blue = smooth[..., 1] > smooth[..., 0] + 6
        hair = (np.abs(smooth - nd.gaussian_filter(body_image, (1, 1, 0))).sum(2) > 24) & ~blue & everything
        hair = nd.binary_fill_holes(nd.binary_opening(hair, iterations=2))
    hair = nd.binary_closing(hair & ~above & (YY < 830), iterations=3)
    mask = largest(nd.binary_opening((everything & above) | hair, iterations=2))
    return layer(image, mask)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    names = sorted(p.stem for p in SOURCE.iterdir() if re.fullmatch(r"[a-z-]+", p.stem))
    reference = read(BODY_REFERENCE)
    boxes = {"arms": {}, "heads": {}, "bodies": {}}
    arms = np.zeros((1024, 1024), bool)
    for side in "LR":
        arms |= arm_mask(reference, side)
        boxes["arms"][side] = (f"arm-{side.lower()}", save(f"arm-{side.lower()}", cut_arm(reference, side)))
    body, skin = cut_body(reference, arms)
    for dress, color in STAND_IN.items():
        if f"dress-{dress}" not in names:
            boxes["bodies"][dress] = (f"dress-{dress}", save(f"dress-{dress}", recolor(body, skin, color)))
    for name in names:
        if name.startswith("dress-"):
            boxes["bodies"][name[6:]] = (name, save(name, cut_body(read(name), arms)[0]))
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
    lines.append("/** 已經有正式圖的洋裝；其他的是換顏色代替，畫面會加上圖案 */")
    lines.append(f"export const DRAWN: ReadonlySet<string> = new Set([{', '.join(chr(34) + d + chr(34) for d in drawn)}]);")
    TS.write_text("\n".join(lines) + "\n", encoding="utf8", newline="\n")


main()
