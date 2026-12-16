"""把背景和星星圖示做成遊戲用的檔案。在專案根目錄執行：python docs/creature-preview/make_props.py

需要 pillow、numpy、scipy。輸出：
- public/backgrounds/home.webp、home-<節日>.webp：首頁背景，1080x1920（9:16）。比較長的手機請用等比填滿、左右裁切；
  角色站的草地在畫面下方三分之一的中央。
- public/backgrounds/room-*.webp：「我的家」的場景，1600x1600，地面從高度 60% 開始。
- public/ui/*.webp：去背的立體圖示，512x512，置中。sound-on 和 sound-off 的喇叭位置相同，切換時不會跳動。
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

from slice_3d import replace_retry

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "docs/20261215"
HOMES = {
    "home": "kxua9wkxua9wkxua",
    "home-christmas": "9f21c75bd12e6a4d",
    "home-halloween": "4698a45962e0a977",
}
# 同一組的圖示共用裁切範圍
ICONS = [
    {"star": "ylcthylcthylcthy"},
    {"book": "5u7as15u7as15u7a"},
    {"parent": "ukf0vtukf0vtukf0"},
    {"sound-on": "smagqysmagqysmag", "sound-off": "vrt99pvrt99pvrt9"},
    {"back": "70oe7c70oe7c70oe"},
]
# 原圖和地面起點（佔圖高的比例）
ROOMS = {
    "bedroom": ("lu8t8plu8t8plu8t", 0.690),
    "garden": ("qiphdfqiphdfqiph", 0.625),
    "space": ("jfr1fljfr1fljfr1", 0.636),
    "forest": ("3l80g03l80g03l80", 0.600),
    "sea": ("19tmxt19tmxt19tm", 0.645),
}
ROOM_SIZE, FLOOR = 1600, 0.60


def save_atomic(im, path, **opts):
    """先寫暫存檔再改名：App 打包時若讀到寫到一半的空檔會失敗"""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    im.save(tmp, format="WEBP", **opts)
    replace_retry(tmp, path)


def background(name, code):
    im = source(code)
    # 原圖只有 756x1344，放大後稍微銳化，避免在手機上發糊
    im = im.resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    save_atomic(im, ROOT / f"public/backgrounds/{name}.webp", quality=86, method=6)


def source(code):
    return Image.open(SRC / f"Gemini_Generated_Image_{code}.jpeg").convert("RGB")


def room(name, code, floor):
    im = source(code)
    w, h = im.size
    # 牆面裁掉上緣、地面往下延伸，讓地面起點落在 60%；牆上的窗戶和星星不變形
    split, wall = round(floor * h), round(FLOOR * h)
    horizon = round(FLOOR * ROOM_SIZE)
    out = Image.new("RGB", (ROOM_SIZE, ROOM_SIZE))
    out.paste(im.resize((ROOM_SIZE, horizon), Image.LANCZOS, box=(0, split - wall, w, split)), (0, 0))
    out.paste(im.resize((ROOM_SIZE, ROOM_SIZE - horizon), Image.LANCZOS, box=(0, split, w, h)), (0, horizon))
    out = out.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    save_atomic(out, ROOT / f"public/backgrounds/room-{name}.webp", quality=84, method=6)


def cut_out(code):
    img = np.asarray(source(code)).astype(float)
    dist = np.linalg.norm(img - 255, axis=2)
    lab, _ = nd.label(dist < 14)
    fg = nd.binary_fill_holes(lab != lab[0, 0])
    # 去掉 JPEG 壓縮留下的小雜點
    lab, n = nd.label(fg)
    fg = np.isin(lab, 1 + np.flatnonzero(nd.sum(fg, lab, range(1, n + 1)) > 400))
    depth = nd.distance_transform_edt(fg)
    # 外緣按接近白色的程度做半透明，內側維持不透明
    alpha = np.where(depth > 3, 1.0, np.where(fg, np.clip(dist / 60, 0, 1), 0.0))
    _, (fy, fx) = nd.distance_transform_edt(~(depth > 3), return_indices=True)
    color = np.where((depth > 3)[..., None], img, img[fy, fx])
    return Image.fromarray(np.dstack([color, alpha * 255]).round().clip(0, 255).astype("uint8"), "RGBA")


def icons(group):
    cut = {name: cut_out(code) for name, code in group.items()}
    boxes = np.array([im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox() for im in cut.values()])
    box = (*boxes[:, :2].min(0).tolist(), *boxes[:, 2:].max(0).tolist())
    for name, im in cut.items():
        im = im.crop(box)
        # 置中放進正方形，四邊留一點空間給縮放和發光
        side = round(max(im.size) * 1.06)
        square = Image.new("RGBA", (side, side))
        square.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
        save_atomic(square.resize((512, 512), Image.LANCZOS), ROOT / f"public/ui/{name}.webp", quality=92, method=6)


if __name__ == "__main__":
    for name, code in HOMES.items():
        background(name, code)
    for group in ICONS:
        icons(group)
    for name, (code, floor) in ROOMS.items():
        room(name, code, floor)
