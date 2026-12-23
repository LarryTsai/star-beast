"""把星星裝備做成遊戲用的檔案。在專案根目錄執行：python docs/creature-preview/make_gear.py

需要 pillow、numpy、scipy。輸出到 public/gear/：
- cape、aura、guardian、wingL、wingR.webp：去背，裁到剛好的大小
- rig.json：每件的位置 box [x, y, 寬, 高] 和旋轉中心 pivot，用角色畫布的 240x220 座標（和 Gear.tsx 相同）。
  guardian 是最上面那一顆的位置，其他顆繞著 pivot 等距離排開。
"""
import json
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageOps

from make_props import ROOT, save_atomic
from make_toys import cut_out, pixels
from slice_3d import write_atomic

OUT = ROOT / "public/gear"
CENTER = (120, 116)
# 光環在頭的正後方，像太陽；放大到整個身體會像船舵，也會和翅膀的金色羽毛混在一起
HEAD = (120, 86)
# 圖、輸出寬度（像素）、在畫布上的寬度、圖上的定位點（佔寬高的比例）、定位點在畫布上的位置、旋轉中心
GEAR = {
    "cape": ("2794d9ea92c7269d", 640, 150, (0.5, 0), (120, 106), (120, 132)),
    "aura": ("0a5446502d5362f4", 640, 158, (0.5, 0.5), HEAD, HEAD),
    "guardian": ("524a0a1df6994b80", 256, 36, (0.5, 0.5), (120, 6), CENTER),
    "wingL": ("be57d825ba28b3b1", 512, 104, (0.95, 0.72), (108, 142), (108, 142)),
}


def make(item):
    name, (code, pixel_width, width, anchor, at, pivot) = item
    im = cut_out(pixels(code), holes=True)
    if name == "aura":  # 調亮，和翅膀的金色分開
        light = Image.blend(im.convert("RGB"), Image.new("RGB", im.size, "#fff3a0"), 0.42)
        light.putalpha(im.getchannel("A"))
        im = light
    ratio = im.height / im.width
    im = im.resize((pixel_width, round(pixel_width * ratio)), Image.LANCZOS)
    box = [at[0] - anchor[0] * width, at[1] - anchor[1] * width * ratio, width, width * ratio]
    save_atomic(im, OUT / f"{name}.webp", quality=90, method=6)
    rig = {name: {"box": [round(v, 2) for v in box], "pivot": list(pivot)}}
    if name == "wingL":
        save_atomic(ImageOps.mirror(im), OUT / "wingR.webp", quality=90, method=6)
        mirrored = [240 - box[0] - width, *box[1:]]
        rig["wingR"] = {"box": [round(v, 2) for v in mirrored], "pivot": [240 - pivot[0], pivot[1]]}
    return rig


if __name__ == "__main__":
    with ThreadPoolExecutor(4) as pool:
        rig = {name: place for part in pool.map(make, GEAR.items()) for name, place in part.items()}
    write_atomic(OUT / "rig.json", lambda t: t.write_text(json.dumps(rig, indent=2), encoding="utf-8"))
