"""把小寵物和星星蛋的原圖切開、去背。在專案根目錄執行：python docs/creature-preview/make_pets.py

需要 pillow、numpy、scipy。原圖在 docs/20261215/，寵物一張 2x2 畫四隻，順序是左上、右上、左下、右下。
輸出 public/pets/：
- <寵物>.webp：512x512，左右置中、底部貼齊地面；八隻用同樣的比例縮放。檔名和 src/features/pets/pets.ts 的 id 相同。
- egg.webp：400x520，和 StarEgg 的 100x130 畫布同比例。沒有裂痕，裂痕由遊戲疊上去。
"""
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage as nd

from make_props import ROOT, save_atomic
from make_toys import cut_out
from make_words import pixels, quarters

SIZE = 512
EGG = "04187919d453e636"
# 毛或繩子的縫隙會留白底，要多清一次；其他的清了反而會咬到邊緣
ROUGH = {"hedgehog", "egg"}
SHEETS = {
    "36938dc632fe3347": ("chick", "bunny", "penguin", "fox"),
    "7c79f0b8ad2655fe": ("turtle", "hedgehog", "owl", "dino"),
}


def sheet(code):
    return pixels(f"20261215/Gemini_Generated_Image_{code}.jpeg")


def clean(img, name):
    """去背後，毛和鳥巢的縫隙還有一點白底；和裡面的顏色比，越接近白色就越透明。
    裡面本來就是淺色的地方分不出來，不動"""
    cut = cut_out(img)
    if name not in ROUGH:
        return cut
    im = np.pad(np.asarray(cut).astype(float), ((2, 2), (2, 2), (0, 0)))
    color, alpha = im[..., :3], im[..., 3]
    depth = nd.distance_transform_edt(alpha > 128)
    inner = depth > 9
    near = nd.distance_transform_edt(~inner, return_distances=False, return_indices=True)
    base = nd.gaussian_filter(color[near[0], near[1]], (3, 3, 0))
    to_white = 255 - base
    length = (to_white**2).sum(2)
    white = np.clip(((color - base) * to_white).sum(2) / np.maximum(length, 1), 0, 1)
    white = np.where(~inner & (length > 130**2), np.clip((white - 0.35) / 0.35, 0, 1), 0)
    color = np.where((white > 0)[..., None], base, color)
    out = Image.fromarray(np.dstack([color, alpha * (1 - white)]).round().clip(0, 255).astype("uint8"), "RGBA")
    return out.crop(out.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox())


def place(im, canvas, bottom, scale):
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    out = Image.new("RGBA", canvas)
    out.paste(im, ((canvas[0] - im.width) // 2, bottom - im.height))
    return out


def save(im, name):
    save_atomic(im, ROOT / f"public/pets/{name}.webp", quality=90, method=6)


if __name__ == "__main__":
    names = [name for group in SHEETS.values() for name in group]
    parts = [part for code in SHEETS for part in quarters(sheet(code), code)]
    with ProcessPoolExecutor(4) as pool:
        *pets, egg = pool.map(clean, [*parts, sheet(EGG)], [*names, "egg"])
    scale = SIZE / max(max(im.size) for im in pets)
    for name, im in zip(names, pets):
        save(place(im, (SIZE, SIZE), SIZE, scale), name)
    save(place(egg, (400, 520), 516, min(392 / egg.width, 484 / egg.height)), "egg")
