"""把好習慣卡片的圖切開、去背。在專案根目錄執行：python docs/creature-preview/make_habits.py

需要 pillow、numpy、scipy。原圖在 docs/20261215/，一張 2x2 畫四樣，順序是左上、右上、左下、右下。
輸出 public/habits/<習慣>.webp，512x512、置中、四周留 5%；檔名和 src/features/habits/habits.ts 的 id 相同。
早上刷牙（morning-teeth）沿用 public/words/toothbrush.webp，這裡不另外輸出。
"""
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage as nd

from make_props import ROOT, save_atomic
from make_toys import cut_out
from make_words import pixels, quarters

SIZE, MARGIN = 512, 0.05
SHEETS = {
    "1c9fa0e2257f6f89": ("get-dressed", "breakfast", "wash-hands", "tidy-toys"),
    "186bc660ac69f8a3": ("shoes", "veggies", "help-out", "say-thanks"),
    "5f8f0e6251ca01b6": ("bath", "night-teeth", "potty", "bed-on-time"),
}
# 縫隙會留白底的要多清一次：和白色的差距在前一個數字以下全透明，後一個以上不動。
# 青菜的莖本來就淺，只能輕輕清；其他的不清，免得泡泡和枕頭被挖掉
GAPS = {"veggies": (14, 45), "help-out": (40, 120)}


def clear_gaps(im, low, high):
    """接近白色的地方變透明，顏色換成旁邊的，縮小後才不會有白邊"""
    px = np.asarray(im).astype(float)
    solid = np.clip((np.linalg.norm(px[..., :3] - 255, axis=2) - low) / (high - low), 0, 1)
    near = nd.distance_transform_edt(solid < 1, return_distances=False, return_indices=True)
    color = px[..., :3][near[0], near[1]]
    return Image.fromarray(np.dstack([color, px[..., 3] * solid]).round().astype("uint8"), "RGBA")


def save(img, name):
    im = cut_out(img)
    if name in GAPS:
        im = clear_gaps(im, *GAPS[name])
    scale = SIZE * (1 - 2 * MARGIN) / max(im.size)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    square = Image.new("RGBA", (SIZE, SIZE))
    square.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    save_atomic(square, ROOT / f"public/habits/{name}.webp", quality=90, method=6)


if __name__ == "__main__":
    jobs = []
    for code, names in SHEETS.items():
        jobs += zip(quarters(pixels(f"20261215/Gemini_Generated_Image_{code}.jpeg"), code), names)
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(save, *zip(*jobs)))
