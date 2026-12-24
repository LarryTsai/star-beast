"""把公主的城堡門和魔法緞帶去背。在專案根目錄執行：python docs/creature-preview/make_door.py

需要 pillow、numpy、scipy。原圖在 docs/20261215/，一張畫一樣。輸出 public/princesses/：
- door.webp：608x800，左右置中、底部貼齊，和 Door 元件的 76x100 畫布同比例。
- ribbon.webp：256x256，置中。
"""
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

from make_props import ROOT, save_atomic
from make_toys import cut_out
from make_words import pixels

# 名稱: (原圖, 畫布, 是否貼齊底部)
ITEMS = {
    "door": ("2d9e5ad03d8dae07", (608, 800), True),
    "ribbon": ("f356360f3260762b", (256, 256), False),
}


def make(name):
    code, (width, height), grounded = ITEMS[name]
    im = cut_out(pixels(f"20261215/Gemini_Generated_Image_{code}.jpeg"))
    scale = min((width - 8) / im.width, (height - 8) / im.height)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    out = Image.new("RGBA", (width, height))
    out.paste(im, ((width - im.width) // 2, (height - im.height) // (1 if grounded else 2)))
    save_atomic(out, ROOT / f"public/princesses/{name}.webp", quality=90, method=6)


if __name__ == "__main__":
    with ProcessPoolExecutor(2) as pool:
        list(pool.map(make, ITEMS))
