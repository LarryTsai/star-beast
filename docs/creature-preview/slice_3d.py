"""把立體版角色拆成分層圖。在專案根目錄執行：python docs/creature-preview/slice_3d.py

需要 pillow、numpy、scipy。輸出到 public/creatures/<角色>/，格式和 main 約定的一致：
15 層同名 webp 加 rig.json，畫布 1199x1312，腳底約 y=1265，中線約 x=547。
星光獸另外多 wingL、wingR 兩層，放在最後面。

立體圖沒有輪廓線，所以部位的切線是照原圖手動描的，座標都是原圖（864x1152）座標。
"""
import base64
import json
import os
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "docs/20261215"
OUT = ROOT / "public/creatures"
HERE = Path(__file__).parent

CANVAS = (1199, 1312)
# 三隻原圖大小、站位相同，共用同一組縮放：腳底 y=1005 對到 1265，中線 x=432 對到 547
SCALE = 1.38
SHIFT = (547 - 432 * SCALE, 1265 - 1005 * SCALE)

FACE_FILES = ("faceLaugh", "faceSurprised", "faceThinking", "faceYawn")
src = lambda code: SRC / f"Gemini_Generated_Image_{code}.jpeg"

# 共用的切線；三隻的頭、手臂位置幾乎相同
HEAD = [(160, 130), (704, 130), (680, 400), (670, 470), (650, 540), (600, 585), (530, 608), (432, 616),
        (335, 608), (265, 585), (215, 540), (195, 470), (185, 400)]
EAR_L = [(160, 130), (360, 130), (350, 262), (300, 290), (255, 330), (225, 390), (200, 430), (160, 440)]
# 內側沿著腋下的接縫；切進身體的話，抬手時身體會缺一角
ARM_L = [(350, 645), (335, 612), (290, 618), (240, 662), (195, 706), (178, 760), (198, 808), (282, 808),
         (305, 765), (321, 744), (336, 700)]
BODY = [(325, 598), (545, 598), (585, 880), (575, 1012), (290, 1012), (282, 880)]

# 第二階段：個子較高，縮小一點才放得進同一張畫布；遊戲裡再放大顯示
TALL = {
    # 眨眼換掉的範圍：中間到鼻子上緣為止，兩側到大笑的嘴角上面為止
    "nose_top": 478,
    "eye_bottom": 518,
    "scale": 1.30,
    "feet": 1047,
    "head": [(130, 70), (734, 70), (734, 430), (672, 470), (655, 520), (632, 546), (590, 574), (535, 597), (432, 608),
             (330, 597), (275, 574), (233, 546), (210, 520), (193, 470), (130, 430)],
    "ear": [(130, 70), (330, 70), (372, 250), (318, 300), (275, 335), (250, 380), (238, 432), (130, 440)],
    "ear_pivot": (290, 330),
    # 手臂從護肩下面開始，護肩跟著身體
    "arm": [(245, 684), (285, 692), (330, 684), (336, 700), (325, 735), (301, 766), (290, 790), (262, 874),
            (184, 874), (168, 853), (168, 812), (183, 782), (184, 768), (212, 700), (228, 690)],
    # 右手擋住的那段尾巴，手移開時要看得到
    "tail_under": [(572, 835), (615, 842), (650, 836), (672, 812), (690, 762), (702, 762), (702, 915), (572, 915)],
    "neck": 125,
    "joint": {"wingL": 48, "wingR": 48},
    "tail_zone": (572, 740, 930),
    "pivots": {"armL": (305, 690), "armR": (560, 690), "body": (432, 1047), "head": (432, 605),
               "tail": (578, 870), "tailStar": (578, 870), "wingL": (290, 620), "wingR": (575, 620)},
    "tail_color": "gold",
    "belly_color": "gold",
}

# 第三階段：比例更修長、翅膀很大；兩隻的站姿和肩甲輪廓相同，共用一組切線
FINAL = {
    "nose_top": 396,
    "eye_bottom": 415,
    "face_top": 300,
    "eye_box": (325, 330, 540, 405),
    "mouth_box": (365, 380, 500, 490),
    "scale": 1.28,
    "feet": 1070,
    "head": [(200, 90), (664, 90), (664, 250), (625, 300), (603, 325), (585, 346), (600, 382), (577, 425), (525, 453),
             (482, 468), (432, 474), (382, 468), (340, 453), (288, 425), (265, 382), (280, 346), (262, 325), (240, 300),
             (200, 250)],
    "ear": [(200, 90), (360, 90), (378, 210), (352, 250), (340, 264), (324, 285), (312, 305), (304, 328), (301, 348),
            (280, 346), (262, 325), (240, 300), (200, 250)],
    "ear_pivot": (318, 290),
    # 手臂從肩甲的羽毛下緣開始
    "arm": [(279, 592), (287, 593), (298, 589), (313, 579), (318, 585), (328, 581), (341, 567), (344, 569), (344, 610),
            (342, 622), (336, 635), (331, 646), (318, 668), (316, 700), (300, 728), (290, 740), (288, 803), (215, 803),
            (200, 790), (195, 760), (205, 725), (215, 700), (225, 670), (230, 645), (250, 638), (275, 603)],
    # 肩甲跟著身體；腰側露出的那片小羽毛也算身體，翅膀拍動時才不會亂跑
    "body_left": [(340, 440), (317, 462), (317, 467), (320, 471), (308, 478), (313, 483), (304, 487), (291, 495),
                  (294, 499), (306, 503), (303, 508), (293, 520), (285, 532), (289, 534), (280, 543), (268, 555),
                  (272, 559), (273, 562), (260, 575), (246, 587), (252, 590), (270, 589), (279, 584), (279, 592),
                  (344, 600), (344, 610), (342, 622), (336, 635), (331, 646), (330, 656), (340, 657), (338, 668),
                  (322, 700), (297, 740), (290, 760), (260, 1080)],
    "neck": 95,
    "joint": {"wingL": 90, "wingR": 90, "tail": 135, "armL": 35, "armR": 35},
    "wing_zone": (190, 612, 335),
    # 各部位只在這些範圍內補色，大幅擺動時補色才不會從旁邊露出來
    "fill": {
        "armL": [(270, 540), (350, 540), (350, 625), (270, 625)],
        "wingL": [(250, 440), (400, 440), (400, 572), (300, 572), (285, 590), (250, 590)],
        "tail": [(422, 806), (545, 812), (570, 830), (570, 972), (545, 972), (480, 955), (480, 900), (430, 850)],
    },
    # 尾巴從右腿後面繞過去，兩腿中間也看得到一小段
    "tail_shapes": [
        [(565, 800), (563, 850), (557, 885), (549, 925), (558, 940), (559, 950), (554, 978), (560, 1000), (800, 1000), (800, 780), (680, 780), (655, 814), (600, 814)],
        [(424, 824), (443, 825), (450, 848), (460, 885), (466, 915), (466, 932), (440, 915), (420, 870), (414, 850)],
    ],
    "pivots": {"armL": (312, 590), "armR": (553, 590), "body": (432, 1070), "head": (432, 470),
               "tail": (470, 870), "wingL": (292, 505), "wingR": (573, 505),
               "bellyStar": (432, 720), "crown": (432, 270)},
    "tail_color": "gold",
    "belly_color": "gold",
    "wings": True,
}
for part in ("arm", "wing"):
    FINAL["fill"][part + "R"] = [(865 - x, y) for x, y in FINAL["fill"][part + "L"]]
FINAL["body"] = FINAL["body_left"] + [(865 - x, y) for x, y in reversed(FINAL["body_left"])]

CHARACTERS = {
    "starter": {
        "base": "v4z0b2v4z0b2v4z0",
        "faces": ["nahsp9nahsp9nahs (7)", "nahsp9nahsp9nahs (6)", "nahsp9nahsp9nahs (5)", "nahsp9nahsp9nahs (4)"],
        "crown": ("blue", (340, 190, 525, 365)),
        "tail_star": (690, 670, 830, 805),
        "belly": (375, 735, 490, 850),
    },
    "lightning": {
        "base": "2j59o82j59o82j59",
        "faces": ["nahsp9nahsp9nahs (3)", "nahsp9nahsp9nahs (2)", "nahsp9nahsp9nahs (1)", "nahsp9nahsp9nahs"],
        "crown": ("yellow", (335, 190, 525, 360)),
        "tail_star": (680, 610, 815, 795),
        "belly": (385, 725, 478, 860),
    },
    "starlight": {
        "base": "vizx3evizx3evizx",
        "faces": ["80tzr980tzr980tz", "f8dhutf8dhutf8dh (1)", "f8dhutf8dhutf8dh (2)", "nahsp9nahsp9nahs (8)"],
        "crown": ("yellow", (335, 190, 525, 365)),
        "tail_star": (685, 665, 830, 800),
        "belly": (370, 735, 495, 850),
        "wings": True,
    },
    # 來串門子的朋友；耳朵形狀和裝飾顏色不同
    "forest": {
        "base": "654df9778efde45e",
        "faces": ["f0df43b646bc086d", "ea4f1224a9b92349", "44a891839bc22b77", "7baef65d1385c1fc"],
        "crown": ("orange", (335, 190, 530, 385)),
        "tail_star": (680, 600, 830, 785),
        "tail_color": "darkgreen",
        "belly": (380, 735, 490, 862),
        "belly_color": "darkgreen",
        "ear": [(90, 130), (330, 130), (345, 278), (300, 305), (262, 350), (247, 396), (90, 420)],
        "ear_pivot": (290, 335),
    },
    "water": {
        "base": "a0654a824ba40090",
        "faces": ["4b3d8b017fc1a24d", "14e2b376915ef7a7", "e48f794fcc839099", "5bba823b96b50f7d"],
        "crown": ("deepblue", (385, 285, 480, 392)),
        "tail_star": (680, 660, 840, 812),
        "tail_color": "coral",
        "belly": (388, 738, 478, 852),
        "belly_color": "deepblue",
        "ear": [(90, 130), (320, 130), (332, 288), (290, 318), (258, 360), (240, 425), (90, 430)],
        "ear_pivot": (283, 350),
    },
    "lightning-2": {
        **TALL,
        "base": "bd6a87f7410f0a64",
        "faces": ["dadbbf3d410922c5", "8a26bf2d784c0270", "bccd79ab2fc24eff", "5ab28044ffca1df9"],
        "crown": ("gold", (280, 212, 585, 378)),
        "tail_star": (675, 585, 820, 815),
        "belly": (378, 728, 485, 862),
        "body": [(222, 560), (642, 560), (642, 695), (545, 700), (592, 880), (600, 1055), (264, 1055), (272, 880),
                 (320, 700), (222, 695)],
    },
    "starlight-2": {
        **TALL,
        "base": "e4d17795fbb8b8d7",
        "faces": ["6ce207bd808f6aaf", "6bf1ccce03110ac7", "bd44a08832c927a6", "bcd29a077ba541eb"],
        "crown": ("gold", (312, 222, 558, 372)),
        "tail_star": (695, 675, 832, 815),
        "belly": (380, 742, 482, 842),
        "body": [(272, 594), (593, 594), (605, 615), (627, 640), (629, 665), (619, 672), (619, 702), (545, 702), (592, 880),
                 (600, 1055), (264, 1055), (272, 880), (320, 702), (246, 702), (246, 672), (236, 665), (238, 640), (260, 615)],
        "wings": True,
    },
}
CHARACTERS["lightning-3"] = {
    **FINAL,
    "base": "5cccf124c580d91d",
    "faces": ["ce9b5b5cf925944b", "c1ffa324fcb56fcc", "daf260d9634b9a06", "5db57353a732aae0"],
    "crown": ("gold", (330, 198, 535, 338)),
    "tail_star": (680, 640, 802, 866),
    "star_pivot": (735, 825),
    "belly": (395, 656, 475, 772),
}
CHARACTERS["starlight-3"] = {
    **FINAL,
    "base": "c677ab3af0ce68db",
    "faces": ["194f3631999f1af1", "978c653cd86c1c5c", "bec189599d3bc9f9", "8320c787562f9b0c"],
    "crown": ("gold", (360, 188, 505, 316)),
    "tail_star": (680, 630, 830, 782),
    "star_pivot": (738, 752),
    "belly": (395, 686, 475, 765),
}
# 依顏色挑出額頭、尾巴和肚子上的裝飾
COLORS = {
    "yellow": lambda r, g, b: (r - b > 55) & (r > 200) & (g > 170),
    "blue": lambda r, g, b: b - r > 55,  # 星星比毛色飽和，用藍減紅分開
    "orange": lambda r, g, b: (r - b > 70) & (r - g > 45),
    "darkgreen": lambda r, g, b: r < 85,
    "deepblue": lambda r, g, b: b - g > 35,
    "gold": lambda r, g, b: (r - b > 60) & (r - g < 72) & (r > 120),
    "coral": lambda r, g, b: r - g > 45,
}

# 由後到前；main 的遊戲照這個順序疊
ORDER = ["wingL", "wingR", "tail", "tailStar", "armL", "armR", "body", "bellyStar", "earL", "earR", "head", "crown"]
# 前方部位底下要補多遠，轉動時根部才不會露出背景
REACH = {"wingL": 60, "wingR": 60, "tail": 50, "armL": 50, "armR": 50, "body": 80, "earL": 45, "earR": 45, "head": 60}
JOINT = {"armL": 58, "armR": 58, "tail": 48, "wingL": 75, "wingR": 75}
PIVOT = {
    "wingL": (325, 610), "wingR": (540, 610), "tail": (575, 850), "tailStar": (575, 850),
    "armL": (330, 655), "armR": (535, 655), "body": (432, 1005), "bellyStar": (432, 790),
    "earL": (275, 335), "earR": (590, 335), "head": (432, 610), "crown": (432, 280),
}


def write_atomic(path, write):
    """先寫暫存檔再改名：App 打包時若讀到寫到一半的空檔會失敗"""
    tmp = path.with_name(path.name + ".tmp")
    write(tmp)
    replace_retry(tmp, path)


def replace_retry(tmp, path, tries=40):
    """App 正在讀舊檔時，Windows 會暫時不讓改名，等一下再試"""
    for left in reversed(range(tries)):
        try:
            os.replace(tmp, path)
            return
        except PermissionError:
            if not left:
                raise
            time.sleep(0.25)


def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(float)


def polygon(points, size):
    im = Image.new("L", size)
    ImageDraw.Draw(im).polygon(points, fill=255)
    return np.asarray(im) > 0


def box(x0, y0, x1, y1, shape):
    m = np.zeros(shape, bool)
    m[y0:y1, x0:x1] = True
    return m


def biggest(mask):
    lab, n = nd.label(mask)
    if not n:
        return mask
    return lab == 1 + int(np.argmax(nd.sum(mask, lab, range(1, n + 1))))


def background(img):
    """近白色且夠大的區域都算背景，包括被身體圍住的空隙"""
    dist = np.linalg.norm(img - 255, axis=2)
    lab, n = nd.label(dist < 14)
    sizes = nd.sum(np.ones_like(dist), lab, range(1, n + 1))
    return np.isin(lab, 1 + np.where(sizes > 150)[0]), dist


def to_canvas(rgb, a, scale=SCALE, shift=SHIFT):
    """原圖座標的圖層轉成遊戲畫布。顏色和透明度分開縮放，硬邊才不會產生亮邊"""
    w, h = round(rgb.shape[1] * scale), round(rgb.shape[0] * scale)
    color = Image.fromarray(rgb.clip(0, 255).round().astype("uint8"), "RGB").resize((w, h), Image.LANCZOS)
    alpha = Image.fromarray((a * 255).clip(0, 255).round().astype("uint8"), "L").resize((w, h), Image.BILINEAR)
    color.putalpha(alpha)
    out = Image.new("RGBA", CANVAS)
    out.paste(color, (round(shift[0]), round(shift[1])))
    return np.asarray(out)


def canvas_point(p, scale=SCALE, shift=SHIFT):
    return [round(p[0] * scale + shift[0]), round(p[1] * scale + shift[1])]


def slice_character(name, cfg):
    img = load(src(cfg["base"]))
    H, W, _ = img.shape
    size = (W, H)
    scale = cfg.get("scale", SCALE)
    shift = (547 - 432 * scale, 1265 - cfg.get("feet", 1005) * scale)
    yy, xx = np.mgrid[:H, :W]
    bg, dist = background(img)
    if "ear" in cfg:  # 這兩隻的眼白接近純白，不能當成背景
        bg &= ~box(*cfg.get("eye_box", (275, 405, 590, 520)), img.shape[:2])
    if "fill" in cfg:  # 去掉和角色分開的碎點
        lab, n = nd.label(~bg)
        bg |= np.isin(lab, 1 + np.flatnonzero(nd.sum(~bg, lab, range(1, n + 1)) < 200))
    fg = ~bg
    # 只有外緣半透明（越接近白色越透明）；內側淺色的毛要維持不透明，部位交界才不會浮出細線
    depth = nd.distance_transform_edt(fg)
    alpha = np.where(depth > 3, 1.0, np.where(fg, np.clip(dist / 45, 0, 1), 0.0))

    def colored(name, zone):
        return box(*zone, img.shape[:2]) & COLORS[name](*np.moveaxis(img, 2, 0)) & fg

    crown = colored(*cfg["crown"])
    crown = nd.binary_fill_holes(nd.binary_opening(crown, iterations=2))
    if "feet" not in cfg:
        crown = biggest(crown)
    else:  # 頭冠旁的小裝飾不一定連在一起，只去掉小雜點
        lab, n = nd.label(crown)
        crown = np.isin(lab, 1 + np.flatnonzero(nd.sum(crown, lab, range(1, n + 1)) > 300))
    crown = nd.binary_dilation(crown, iterations=2) & fg

    tip = colored(cfg.get("tail_color", "yellow"), cfg["tail_star"])
    tip = biggest(nd.binary_fill_holes(nd.binary_opening(tip, iterations=2)))
    tip = nd.binary_dilation(tip, iterations=2) & fg
    belly = colored(cfg.get("belly_color", "yellow"), cfg["belly"])
    belly = biggest(nd.binary_fill_holes(nd.binary_opening(belly, iterations=1)))

    ear = cfg.get("ear", EAR_L)
    ear_l = fg & polygon(ear, size)
    ear_r = fg & polygon([(865 - x, y) for x, y in ear], size)
    head_all = (fg & polygon(cfg.get("head", HEAD), size)) | ear_l | ear_r
    ear_l, ear_r = ear_l & head_all, ear_r & head_all
    pivots = dict(PIVOT)
    pivots.update(cfg.get("pivots", {}))
    if "star_pivot" in cfg:  # 尾巴尖端繞著和尾巴相連的地方擺，才不會分開
        pivots["tailStar"] = cfg["star_pivot"]
    if "ear_pivot" in cfg:
        x, y = cfg["ear_pivot"]
        pivots.update(earL=(x, y), earR=(865 - x, y))
    arm = cfg.get("arm", ARM_L)
    arm_l = fg & ~head_all & polygon(arm, size)
    arm_r = fg & ~head_all & polygon([(865 - x, y) for x, y in arm], size) & ~tip
    tx, ty0, ty1 = cfg.get("tail_zone", (572, 760, H))
    tail = fg & (xx > tx) & (yy > ty0) & (yy < ty1) & ~tip & ~arm_r
    if "tail_shapes" in cfg:
        tail = fg & np.any([polygon(t, size) for t in cfg["tail_shapes"]], axis=0) & ~tip & ~arm_r
    wy0, wy1, wx = cfg.get("wing_zone", (390, 705, 335))
    wing_zone = (yy > wy0) & (yy < wy1)
    body_zone = polygon(cfg.get("body", BODY), size)
    body = fg & body_zone & ~head_all & ~arm_l & ~arm_r & ~tail
    parts = {
        "tail": tail, "tailStar": tip, "armL": arm_l, "armR": arm_r, "body": body,
        "earL": ear_l & ~crown, "earR": ear_r & ~crown, "head": head_all & ~ear_l & ~ear_r & ~crown, "crown": crown,
    }
    if cfg.get("wings"):
        parts["wingL"] = fg & wing_zone & (xx < wx) & ~head_all & ~arm_l & ~body
        parts["wingR"] = fg & wing_zone & (xx > 865 - wx) & ~head_all & ~arm_r & ~body & ~tail & ~tip
    order = [n for n in ORDER if n in parts]
    owner = np.full((H, W), -1)
    for i, n in enumerate(order):
        owner[parts[n]] = i
    # 沒被描到的邊角像素歸給最近的部位
    _, (iy, ix) = nd.distance_transform_edt(owner < 0, return_indices=True)
    owner = np.where(fg & (owner < 0), owner[iy, ix], owner)

    folder = OUT / name
    folder.mkdir(parents=True, exist_ok=True)
    rig = {"width": CANVAS[0], "height": CANVAS[1], "layers": {}}

    def save(layer, rgb, a, pivot):
        rgba = to_canvas(rgb, a, scale, shift)
        ys, xs = np.where(rgba[..., 3] > 1)
        if len(xs):
            x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        else:  # 沒有這個部位：放一張透明小圖，遊戲才不會改用暫代圖
            x0, y0, x1, y1 = 0, 0, 2, 2
        layer_im = Image.fromarray(rgba[y0:y1, x0:x1], "RGBA")
        write_atomic(folder / f"{layer}.webp", lambda t: layer_im.save(t, format="WEBP", quality=90, method=6))
        rig["layers"][layer] = {"x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "pivot": canvas_point(pivot, scale, shift)}

    # 背景換成最近的角色顏色，縮放時外緣才不會混到白色
    _, (fy, fx) = nd.distance_transform_edt(bg, return_indices=True)
    solid = img[fy, fx]

    for i, n in enumerate(order):
        mask = owner == i
        # 每一層都用原圖顏色；只有被前方部位蓋住、離接縫較遠的地方才補色，交界處兩層顏色一致
        rgb, a = solid.copy(), np.where(mask, alpha, 0.0)
        if n in REACH:
            cover = owner > i
            # 外緣混到白色背景，不能拿來補色
            clean = mask & (nd.distance_transform_edt(~cover) > 4) & (depth > 6)
            dist_to, (sy, sx) = nd.distance_transform_edt(~clean, return_indices=True)
            hidden = cover & (dist_to < REACH[n]) & (depth > 3)
            if n in JOINT:  # 手臂、尾巴、翅膀只補關節附近，轉動時才不會從旁邊露出補色
                (px, py), radius = pivots[n], cfg.get("joint", {}).get(n, JOINT[n])
                hidden &= (xx - px) ** 2 + (yy - py) ** 2 < radius**2
            if n in cfg.get("fill", {}):  # 臉頰後面也不補，歪頭時才不會露出來
                hidden &= polygon(cfg["fill"][n], size) & ~head_all
            if n == "body" and "neck" in cfg:  # 只補脖子附近，歪頭時才不會從旁邊露出來
                hidden &= (np.abs(xx - 432) < cfg["neck"]) | (yy > 620)
            if n == "tail" and "star_pivot" in cfg:
                hidden |= tip & (dist_to < 22) & (depth > 6)
            if n == "tail" and "tail_under" in cfg:
                hidden |= cover & (depth > 3) & polygon(cfg["tail_under"], size)
            far = hidden & (nd.distance_transform_edt(~mask) > (1 if n in cfg.get("fill", {}) else 4))
            rgb[far] = img[sy, sx][far]
            a = np.where(hidden, 1.0, a)
        save(n, rgb, a, pivots[n])
    save("bellyStar", solid, nd.gaussian_filter(belly.astype(float), 0.8), pivots["bellyStar"])

    # 表情：只換有改變的眼睛、眉毛和嘴巴，周圍底色校正到和本體一致
    face_zone = (head_all & ~ear_l & ~ear_r & ~crown & (yy > cfg.get("face_top", 320))) | (
        fg & box(*cfg.get("mouth_box", (350, 480, 515, 640)), img.shape[:2]))
    face_zone = nd.binary_erosion(face_zone, iterations=6)

    def face(code):
        rgb = load(src(code))
        diff = nd.gaussian_filter(np.abs(rgb - img).max(2), 1.5)
        changed = nd.binary_opening(diff > 24, iterations=2) & face_zone
        changed = nd.binary_dilation(changed, iterations=10) & face_zone
        keep = (face_zone & ~changed).astype(float)
        total = nd.gaussian_filter(keep, 20) + 1e-4
        shift = np.dstack([nd.gaussian_filter((img - rgb)[..., c] * keep, 20) / total for c in range(3)])
        return rgb + shift * (total > 0.02)[..., None], changed

    faces = {n: face(code) for n, code in zip(FACE_FILES, cfg["faces"])}
    if faces:
        laugh, laugh_changed = faces["faceLaugh"]
        # 眨眼：大笑的眼睛配原本的嘴巴
        # 眼睛下緣比鼻子低，兩側要多蓋一點，但避開中間的鼻子和嘴巴
        eyes_only = laugh_changed & ((yy < cfg.get("nose_top", 500)) | ((yy < cfg.get("eye_bottom", 540)) & (np.abs(xx - 432) > 52)))
        faces = {"faceBlink": (laugh, eyes_only), **faces}
    else:
        faces = dict.fromkeys(("faceBlink", *FACE_FILES), (solid, np.zeros((H, W), bool)))
    for n, (rgb, changed) in faces.items():
        rgb = np.where(bg[..., None], solid, rgb)
        save(n, rgb, nd.gaussian_filter(changed.astype(float), 3), pivots["head"])

    write_atomic(folder / "rig.json", lambda t: t.write_text(json.dumps(rig, indent=2), encoding="utf-8"))
    return rig


def build_preview(rigs):
    data = {}
    for name, rig in rigs.items():
        images = {n: "data:image/webp;base64," + base64.b64encode((OUT / name / f"{n}.webp").read_bytes()).decode()
                  for n in rig["layers"]}
        data[name] = {"rig": rig, "images": images}
    page = (HERE / "template.html").read_text(encoding="utf-8").replace("/*CHARACTERS*/", json.dumps(data))
    (HERE / "index.html").write_text(page, encoding="utf-8")


if __name__ == "__main__":
    # 可以只重做指定的角色，例如：slice_3d.py forest water；其他角色的檔案不會動到
    for name in sys.argv[1:] or CHARACTERS:
        slice_character(name, CHARACTERS[name])
    build_preview({n: json.loads((OUT / n / "rig.json").read_text(encoding="utf-8")) for n in CHARACTERS})
