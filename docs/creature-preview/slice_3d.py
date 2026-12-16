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
EAR_R = [(865 - x, y) for x, y in EAR_L]
# 內側沿著腋下的接縫；切進身體的話，抬手時身體會缺一角
ARM_L = [(350, 645), (335, 612), (290, 618), (240, 662), (195, 706), (178, 760), (198, 808), (282, 808),
         (305, 765), (321, 744), (336, 700)]
ARM_R = [(865 - x, y) for x, y in ARM_L]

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
}
# 依顏色挑出額頭、尾巴和肚子上的裝飾
COLORS = {
    "yellow": lambda r, g, b: (r - b > 55) & (r > 200) & (g > 170),
    "blue": lambda r, g, b: b - r > 55,  # 星星比毛色飽和，用藍減紅分開
    "orange": lambda r, g, b: (r - b > 70) & (r - g > 45),
    "darkgreen": lambda r, g, b: r < 85,
    "deepblue": lambda r, g, b: b - g > 35,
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
    yy, xx = np.mgrid[:H, :W]
    bg, dist = background(img)
    if "ear" in cfg:  # 這兩隻的眼白接近純白，不能當成背景
        bg &= ~box(275, 405, 590, 520, img.shape[:2])
    fg = ~bg
    # 只有外緣半透明（越接近白色越透明）；內側淺色的毛要維持不透明，部位交界才不會浮出細線
    depth = nd.distance_transform_edt(fg)
    alpha = np.where(depth > 3, 1.0, np.where(fg, np.clip(dist / 45, 0, 1), 0.0))

    def colored(name, zone):
        return box(*zone, img.shape[:2]) & COLORS[name](*np.moveaxis(img, 2, 0)) & fg

    crown = colored(*cfg["crown"])
    crown = biggest(nd.binary_fill_holes(nd.binary_opening(crown, iterations=2)))
    crown = nd.binary_dilation(crown, iterations=2) & fg

    tip = colored(cfg.get("tail_color", "yellow"), cfg["tail_star"])
    tip = biggest(nd.binary_fill_holes(nd.binary_opening(tip, iterations=2)))
    tip = nd.binary_dilation(tip, iterations=2) & fg
    belly = colored(cfg.get("belly_color", "yellow"), cfg["belly"])
    belly = biggest(nd.binary_fill_holes(nd.binary_opening(belly, iterations=1)))

    ear = cfg.get("ear", EAR_L)
    ear_l = fg & polygon(ear, size)
    ear_r = fg & polygon([(865 - x, y) for x, y in ear], size)
    head_all = (fg & polygon(HEAD, size)) | ear_l | ear_r
    ear_l, ear_r = ear_l & head_all, ear_r & head_all
    pivots = dict(PIVOT)
    if "ear_pivot" in cfg:
        x, y = cfg["ear_pivot"]
        pivots.update(earL=(x, y), earR=(865 - x, y))
    arm_l = fg & ~head_all & polygon(ARM_L, size)
    arm_r = fg & ~head_all & polygon(ARM_R, size)
    tail = fg & (xx > 572) & (yy > 760) & ~tip & ~arm_r
    wing_zone = (yy > 390) & (yy < 705)
    body_zone = polygon([(325, 598), (545, 598), (585, 880), (575, 1012), (290, 1012), (282, 880)], size)
    body = fg & body_zone & ~head_all & ~arm_l & ~arm_r & ~tail
    parts = {
        "tail": tail, "tailStar": tip, "armL": arm_l, "armR": arm_r, "body": body,
        "earL": ear_l & ~crown, "earR": ear_r & ~crown, "head": head_all & ~ear_l & ~ear_r & ~crown, "crown": crown,
    }
    if cfg.get("wings"):
        parts["wingL"] = fg & wing_zone & (xx < 335) & ~head_all & ~arm_l & ~body
        parts["wingR"] = fg & wing_zone & (xx > 530) & ~head_all & ~arm_r & ~body & ~tail & ~tip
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
        rgba = to_canvas(rgb, a)
        ys, xs = np.where(rgba[..., 3] > 1)
        if len(xs):
            x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        else:  # 沒有這個部位：放一張透明小圖，遊戲才不會改用暫代圖
            x0, y0, x1, y1 = 0, 0, 2, 2
        layer_im = Image.fromarray(rgba[y0:y1, x0:x1], "RGBA")
        write_atomic(folder / f"{layer}.webp", lambda t: layer_im.save(t, format="WEBP", quality=90, method=6))
        rig["layers"][layer] = {"x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "pivot": canvas_point(pivot)}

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
                (px, py), radius = PIVOT[n], JOINT[n]
                hidden &= (xx - px) ** 2 + (yy - py) ** 2 < radius**2
            far = hidden & (nd.distance_transform_edt(~mask) > 4)
            rgb[far] = img[sy, sx][far]
            a = np.where(hidden, 1.0, a)
        save(n, rgb, a, pivots[n])
    save("bellyStar", solid, nd.gaussian_filter(belly.astype(float), 0.8), PIVOT["bellyStar"])

    # 表情：只換有改變的眼睛、眉毛和嘴巴，周圍底色校正到和本體一致
    face_zone = (head_all & ~ear_l & ~ear_r & ~crown & (yy > 320)) | (fg & box(350, 480, 515, 640, img.shape[:2]))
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
        eyes_only = laugh_changed & ((yy < 500) | ((yy < 540) & (np.abs(xx - 432) > 52)))
        faces = {"faceBlink": (laugh, eyes_only), **faces}
    else:
        faces = dict.fromkeys(("faceBlink", *FACE_FILES), (solid, np.zeros((H, W), bool)))
    for n, (rgb, changed) in faces.items():
        rgb = np.where(bg[..., None], solid, rgb)
        save(n, rgb, nd.gaussian_filter(changed.astype(float), 3), PIVOT["head"])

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
