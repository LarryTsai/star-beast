"""把節日配件和客串角色做成遊戲用的檔案。在專案根目錄執行：python docs/creature-preview/make_seasons.py

輸出到 public/seasons/<節日>/，座標都和角色相同（畫布 1199x1312，腳底 y=1265，中線 x=547）：
- hat.webp、neck.webp、rig.json：小星獸、雷光獸、星光獸共用
- guest/：客串角色，由後到前是 armL、armR、body、head、faceBlink，加 rig.json
座標註解裡的「原圖」是 1024x1024。圖的代號含「/」時，是 docs/ 底下的檔名（不含 .jpeg）。

只做某個節日：python docs/creature-preview/make_seasons.py lunarNewYear
"""
import sys
import json

import numpy as np
from PIL import Image
from scipy import ndimage as nd

from make_toys import cut_out
from make_toys import pixels as gemini_pixels
from slice_3d import CANVAS, ROOT, background, biggest, canvas_point, polygon, to_canvas, write_atomic

OUT = ROOT / "public/seasons"
SCALE = 1.38
SHIFT = (547 - 512 * SCALE, 1265 - 943 * SCALE)
mirror = lambda pts: [(1024 - x, y) for x, y in pts]


def pixels(code, drop=0):
    """drop：整張圖往下移幾格，讓腳底對到 y=943"""
    if "/" not in code:
        img = gemini_pixels(code)
    else:
        img = np.asarray(Image.open(ROOT / "docs" / f"{code}.jpeg").convert("RGB")).astype(float)
    if drop:
        img = np.concatenate([np.full((drop, img.shape[1], 3), 255.0), img[:-drop]])
    return img

SEASONS = {
    "christmas": {
        # 圖、寬度、高度比例、中心 x、底部 y、轉軸；帽緣要蓋住額頭星星的位置
        "hat": ("f197e517957225d8", 430, 1, 572, 386, (547, 720)),
        "neck": ("5a1089b87cf775a8", 385, 0.84, 552, 922, (547, 1265)),
        "guest": {
            "base": "91e8cc10ddf9db06",
            "blink": "0d7288d3e03d253b",
            "eyes": (410, 345, 615, 392),
            "arm": [(322, 516), (350, 530), (362, 548), (352, 580), (343, 632), (320, 660), (322, 690), (270, 730), (165, 730),
                    (165, 560), (250, 550)],
            "arm_pivot": (352, 560),
            "head": [(300, 80), (820, 80), (820, 385), (712, 385), (712, 500), (680, 565), (600, 600), (512, 608),
                     (420, 600), (345, 565), (312, 500), (312, 330)],
            "cloth": lambda r, g, b: r - g > 75,
            "cloth_from": 490,
            "head_pivot": (512, 560),
        },
    },
    "halloween": {
        "hat": ("c94af694b0b7adaa", 440, 1, 547, 390, (547, 720)),
        "neck": ("838653baa50ae520", 330, 1, 547, 850, (547, 1265)),
        "guest": {
            "base": "95bd3fff13a3226a",
            "arm": [(330, 608), (347, 618), (370, 637), (403, 656), (385, 677), (366, 703), (355, 714), (340, 750),
                    (250, 750), (250, 625)],
            "arm_pivot": (378, 638),
            "head": [(220, 60), (800, 60), (800, 430), (760, 560), (264, 560), (220, 430)],
            "cloth": lambda r, g, b: b - g > 25,
            "cloth_from": 500,
            "head_pivot": (512, 545),
        },
    },
    "lunarNewYear": {
        "hat": ("lunar-new-year/hat", 400, 1, 547, 390, (547, 720)),
        "neck": ("lunar-new-year/scarf", 300, 0.72, 547, 922, (547, 1265)),
        "guest": {
            "base": "lunar-new-year/lion",
            "blink": "lunar-new-year/lion-blink",
            # 原圖腳底在 y=905，往下移到 943
            "drop": 38,
            # 這個高度以下，沒有彩度的淺灰色是地上的陰影，要去掉
            "shadow_from": 830,
            "eyes": (340, 350, 690, 470),
            "arm": [(330, 553), (360, 563), (375, 583), (380, 613), (370, 648), (340, 663), (250, 638), (185, 618),
                    (185, 498), (260, 498), (300, 538)],
            "arm_pivot": (360, 598),
            "head": [(260, 160), (770, 160), (770, 478), (725, 548), (645, 593), (512, 608), (380, 593), (300, 548),
                     (260, 478)],
            "cloth": lambda r, g, b: r - g > 75,
            "cloth_from": 580,
            "head_pivot": (512, 598),
        },
    },
}


def save_layer(folder, rig, name, im, pivot):
    """im 是整張畫布大小的圖層，裁到有內容的範圍再存"""
    x0, y0, x1, y1 = im.getchannel("A").point(lambda v: 255 if v > 1 else 0).getbbox()
    layer = im.crop((x0, y0, x1, y1))
    write_atomic(folder / f"{name}.webp", lambda t: layer.save(t, format="WEBP", quality=90, method=6))
    rig["layers"][name] = {"x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "pivot": list(pivot)}


def save_rig(folder, rig):
    write_atomic(folder / "rig.json", lambda t: t.write_text(json.dumps(rig, indent=2), encoding="utf-8"))


def new_rig():
    return {"width": CANVAS[0], "height": CANVAS[1], "layers": {}}


def outfit(season, cfg):
    folder = OUT / season
    folder.mkdir(parents=True, exist_ok=True)
    rig = new_rig()
    for name in ("hat", "neck"):
        code, width, tall, center, bottom, pivot = cfg[name]
        im = cut_out(pixels(code))
        im = im.resize((width, round(im.height * width / im.width * tall)), Image.LANCZOS)
        canvas = Image.new("RGBA", CANVAS)
        canvas.paste(im, (center - width // 2, bottom - im.height))
        save_layer(folder, rig, name, canvas, pivot)
    save_rig(folder, rig)


def guest(season, cfg):
    folder = OUT / season / "guest"
    folder.mkdir(parents=True, exist_ok=True)
    img = pixels(cfg["base"], cfg.get("drop", 0))
    H, W, _ = img.shape
    yy, xx = np.mgrid[:H, :W]
    bg, dist = background(img)
    lab, _ = nd.label(bg)
    bg = lab == lab[0, 0]  # 鬍子、眼白很淡，只有連到外面的白才是背景
    if "shadow_from" in cfg:
        bg |= (yy > cfg["shadow_from"]) & (np.ptp(img, axis=2) < 30) & (img.min(2) > 90)
    fg = biggest(~bg)
    bg = ~fg
    depth = nd.distance_transform_edt(fg)
    alpha = np.where(depth > 3, 1.0, np.where(fg, np.clip(dist / 45, 0, 1), 0.0))
    _, (fy, fx) = nd.distance_transform_edt(bg, return_indices=True)
    solid = img[fy, fx]

    cloth = cfg["cloth"](*np.moveaxis(nd.gaussian_filter(img, (1.2, 1.2, 0)), 2, 0)) & (yy > cfg["cloth_from"])
    head = fg & polygon(cfg["head"], (W, H)) & ~cloth
    head = nd.binary_fill_holes(biggest(nd.binary_opening(head, iterations=2)))
    arm_l = fg & ~head & polygon(cfg["arm"], (W, H))
    arm_r = fg & ~head & polygon(mirror(cfg["arm"]), (W, H))
    owner = np.where(head, 3, np.where(arm_l, 0, np.where(arm_r, 1, np.where(fg, 2, -1))))
    px, py = cfg["arm_pivot"]
    pivots = {"armL": (px, py), "armR": (1024 - px, py), "body": (512, 943), "head": cfg["head_pivot"]}
    reach = {"armL": 50, "armR": 50, "body": 70}

    rig = new_rig()
    place = lambda rgb, a: Image.fromarray(to_canvas(rgb, a, SCALE, SHIFT), "RGBA")
    point = lambda p: canvas_point(p, SCALE, SHIFT)
    for i, name in enumerate(("armL", "armR", "body", "head")):
        mask = owner == i
        rgb, a = solid.copy(), np.where(mask, alpha, 0.0)
        if name in reach:  # 被前方部位蓋住的地方補色，轉動時才不會露出背景
            cover = owner > i
            # 外緣混到白色背景，不能拿來補色
            clean = mask & (nd.distance_transform_edt(~cover) > 4) & (depth > 6)
            far, (sy, sx) = nd.distance_transform_edt(~clean, return_indices=True)
            hidden = cover & (far < reach[name]) & (depth > 3)
            if name == "body":  # 只補脖子附近，頭歪的時候才不會從旁邊露出來
                hidden &= np.abs(xx - 512) < 120
            else:
                x, y = pivots[name]
                hidden &= (xx - x) ** 2 + (yy - y) ** 2 < 62**2
            repaint = hidden & (nd.distance_transform_edt(~mask) > 4)
            rgb[repaint] = img[sy, sx][repaint]
            a = np.where(hidden, 1.0, a)
        save_layer(folder, rig, name, place(rgb, a), point(pivots[name]))
    if "blink" in cfg:
        other = pixels(cfg["blink"], cfg.get("drop", 0))
        x0, y0, x1, y1 = cfg["eyes"]
        zone = np.zeros((H, W), bool)
        zone[y0:y1, x0:x1] = True
        diff = nd.gaussian_filter(np.abs(other - img).max(2), 1.5)
        changed = nd.binary_dilation(nd.binary_opening((diff > 24) & zone, iterations=1), iterations=8)
        save_layer(folder, rig, "faceBlink", place(other, nd.gaussian_filter(changed.astype(float), 3)),
                   point(pivots["head"]))
    save_rig(folder, rig)


if __name__ == "__main__":
    for season, cfg in SEASONS.items():
        if len(sys.argv) > 1 and season not in sys.argv[1:]:
            continue
        outfit(season, cfg)
        guest(season, cfg["guest"])
