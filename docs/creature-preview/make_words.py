"""把「找找看」的單字圖切開、去背。在專案根目錄執行：python docs/creature-preview/make_words.py [檔名…]，不寫檔名就全部重做

需要 pillow、numpy、scipy。原圖在 docs/words/，一張 2x2 畫四樣，順序是左上、右上、左下、右下。
輸出 public/words/<檔名>.webp，512x512、置中、四周留 5%；檔名和 docs/word-pictures.md 相同。
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

from make_props import ROOT, save_atomic
from make_toys import cut_out

SIZE, MARGIN = 512, 0.05
SHEETS = {
    "6b0e0056279c13d0": ("pillow", "blanket", "lamp", "toothbrush"),
    "e136c59b6447cc9e": ("window", "mirror", "table", "bed"),
    "08023e2053ccba5b": ("cup", "pajamas", "door", "nest"),
    "fb1d3da45d6c622b": ("worm", "acorn", "rock", "river"),
    "13065f70d81f385a": ("spaceship", "helmet", "jellyfish", "starfish"),
    "75c14e2552b24fb8": ("seahorse", "rice-ball", "dragon-boat", "rice-dumpling"),
    "7264e156456355df": ("paddle", "bamboo", "pomelo", "moon-rabbit"),
    # 右上畫成睡覺的眼罩，和萬聖節的面具不符，改用 MASK 那張
    "4f93431fd477bef1": ("swing", None, "stocking", "gingerbread"),
    "58c6b5eb37347dc1": ("apple", "bird", "fish", "cookie"),
    "8ca759eba16e943e": ("duck", "flower", "butterfly", "bee"),
    "b8dadaed7ace0888": ("tree", "frog", "carrot", "ladybug"),
    "79e40d6cf3fe68c5": ("leaf", "snail", "ant", "sun"),
    "14da0d6e8fe5a76d": ("cloud", "rain", "rainbow", "clock"),
    "0fe1bcd1681225e5": ("book", "chair", "sock", "box"),
    "d3c1f99fecee5a78": ("moon", "earth", "planet", "comet"),
    "fbbb909027f64acd": ("astronaut", "alien", "telescope", "mushroom"),
    "f3b1340944823b56": ("bear", "deer", "squirrel", "monkey"),
    "f16cea0290523d4c": ("whale", "dolphin", "shark", "turtle"),
    "58fa0daba4d415a8": ("crab", "octopus", "shell", "wave"),
    "6a3bcfdcb39e8878": ("boat", "island", "berry", "honey"),
}
# 沿用其他地方已經有的圖
MASK = "words/Gemini_Generated_Image_dab340902f5179e8.jpeg"
SLIDE = "20261215/Gemini_Generated_Image_05a5bbb712d40d64.jpeg"
LION = ROOT / "public/seasons/lunarNewYear/guest"


def pixels(path):
    return np.asarray(Image.open(ROOT / "docs" / path).convert("RGB")).astype(float)


def lion():
    """用已經去背的小舞獅圖層疊起來；原圖腳下有陰影，直接去背會留下白塊"""
    rig = json.loads((LION / "rig.json").read_text(encoding="utf-8"))
    out = Image.new("RGBA", (rig["width"], rig["height"]))
    for part in ("armL", "armR", "body", "head"):
        box = rig["layers"][part]
        layer = Image.new("RGBA", out.size)
        layer.paste(Image.open(LION / f"{part}.webp").convert("RGBA"), (round(box["x"]), round(box["y"])))
        out.alpha_composite(layer)
    return out.crop(out.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox())


def save(img, name):
    im = img if isinstance(img, Image.Image) else cut_out(img, holes=True)
    scale = SIZE * (1 - 2 * MARGIN) / max(im.size)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    square = Image.new("RGBA", (SIZE, SIZE))
    square.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    save_atomic(square, ROOT / f"public/words/{name}.webp", quality=90, method=6)


def quarters(img, code):
    h, w = (n // 2 for n in img.shape[:2])
    # 切線上必須是白底，否則會把東西切斷
    seam = np.concatenate([img[h - 4:h + 4].reshape(-1, 3), img[:, w - 4:w + 4].reshape(-1, 3)])
    if np.linalg.norm(seam - 255, axis=1).max() > 40:
        raise SystemExit(f"{code}：有東西跨過中線，請重新生圖")
    return img[:h, :w], img[:h, w:], img[h:, :w], img[h:, w:]


if __name__ == "__main__":
    wanted = set(sys.argv[1:])
    jobs = []
    for code, names in SHEETS.items():
        if wanted and wanted.isdisjoint(names):
            continue
        parts = quarters(pixels(f"words/Gemini_Generated_Image_{code}.jpeg"), code)
        jobs += [(part, name) for part, name in zip(parts, names) if name]
    jobs += [(pixels(MASK), "mask"), (pixels(SLIDE), "slide"), (lion(), "lion-dance")]
    jobs = [job for job in jobs if not wanted or job[1] in wanted]
    # 一張約 4 秒，同時做 4 張
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(save, *zip(*jobs)))
