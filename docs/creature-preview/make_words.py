"""把「找找看」的單字圖切開、去背。在專案根目錄執行：python docs/creature-preview/make_words.py [檔名…]，不寫檔名就全部重做

需要 pillow、numpy、scipy。原圖在 docs/words/，一張 2x2 畫四樣，順序是左上、右上、左下、右下。
輸出 public/words/<檔名>.webp，512x512、置中、四周留 5%；檔名和 docs/word-pictures.md 相同。
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage as nd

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
    "cc4db3c479a2fe59": ("santa", "reindeer", "christmas-tree", "bell"),
    "d2fcedf4ef000389": ("snowman", "red-envelope", "firecracker", "fireworks"),
    "f654acc0977bbc6b": ("dragon", "dumpling", "orange", "mountain"),
    "b30a85ac8b46ef61": ("lantern", "candle", "cake", "candy"),
    "6b88a60baff6cf95": ("ice-cream", "drum", "egg", "moon-cake"),
    "fe7f472df0f3079c": ("tea", "pumpkin", "ghost", "witch"),
    # 第四格的藍色怪獸太像電影角色，不用
    "bd229136c9134fb8": ("bat", "spider", "monster", None),
    "aefc07da86bd3a85": ("dog", "cat", "pig", "cow"),
    "3ac098357269849c": ("horse", "sheep", "goat", "chicken"),
    "a24aa687bfa4705d": ("mouse", "lion", "tiger", "elephant"),
    "d9dc7fc7d782ec8a": ("giraffe", "zebra", "panda", "koala"),
    "db136fb5ce568839": ("unicorn", "banana", "grapes", "watermelon"),
    "c0eda78643d6f8d6": ("hippo", "peacock", "parrot", "swan"),
    "8bd59333ecd63217": ("kangaroo", "crocodile", "snake", "camel"),
    "24f6b321d733a114": ("peach", "pear", "pineapple", "cherry"),
    "9888d69cc951897e": ("lemon", "tomato", "corn", "broccoli"),
    "9b1f02f61e264b24": ("potato", "cucumber", "eggplant", "bread"),
    "11b6f5b0a8bec670": ("cheese", "pizza", "hamburger", "noodles"),
    "635a66288e86cb8b": ("rice", "sushi", "milk", "juice"),
    "5e76c0b6ac60f2f1": ("donut", "chocolate", "popcorn", "sandwich"),
    "a94e14371f283f1a": ("car", "bus", "taxi", "airplane"),
    "48553f719e74927d": ("helicopter", "bicycle", "motorcycle", "truck"),
    "9ffd4e2d4e22831b": ("fire-truck", "ambulance", "police-car", "tractor"),
    "b8394889b6b91ef8": ("ship", "scooter", "racing-car", "skateboard"),
    "ee85f8055fafd037": ("canoe", "sled", "cable-car", "shirt"),
    "dd21e5649e0b3e87": ("pants", "dress", "shoes", "hat"),
    "862590a02bc954c4": ("coat", "gloves", "scarf", "glasses"),
    "5339f6a823a030a4": ("umbrella", "backpack", "crown", "ring"),
    "b6b6e5deca7668a7": ("boots", "cap", "bow", "watch"),
    "ca3219baed97bab2": ("purse", "sunglasses", "tie", "sandals"),
    "12714b592255a9ef": ("eye", "ear", "nose", "mouth"),
    "69bc4463742a8893": ("hand", "foot", "leg", "arm"),
    "2fa89ee4ad6500a0": ("finger", "thumb", "fist", "hands"),
    "366843f35fb34bfe": ("tooth", "bone", "brain", "footprints"),
    "f80d5df93216a0e8": ("tongue", "eyes", "beard", "nails"),
    # 右上的拼圖有一片混色，另外重畫
    "c35e99a51a15c66f": ("ball", None, "kite", "guitar"),
    "8c423e3f4f7ba4a8": ("trumpet", "violin", "microphone", "basketball"),
}
PEOPLE = {
    "689dd0b33c7a9af5": ("baby", "boy", "girl", "mommy"),
    "8c3c75d3a2afe8c6": ("daddy", "grandma", "grandpa", "doctor"),
}
# 人物，還有小星獸表演的心情，只畫上半身，身體在中線和圖的下緣被平切
BUSTS = PEOPLE | {
    "643e0e273450983f": ("glad", "sad", "angry", "sleepy"),
    "8e636742e4933cda": ("surprised", "sick", "silly", "in-love"),
    "da2600d691160a40": ("cool", "scared", "shy", "excited"),
    "e2325a003397440f": ("worried", "thinking", "quiet", "laughing"),
    "8549017394c78271": ("cold", "hot", "hungry", "calm"),
}
SHEETS |= BUSTS
HALF_BODY = {name for names in BUSTS.values() for name in names}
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


# 縫隙太小、自動挖洞挖不到的，要多清一次；數字的意思見 clear_gaps
GAPS = {"firecracker": (40, 120), "broccoli": (25, 60)}
# 火焰外圈有光暈，去背後會變成白邊，只清外圈
GLOW = {"candle": (60, 120)}
# 裡面的白色是東西本身，不要當成縫隙挖掉
SOLID = {"milk", "scared"} | {name for names in PEOPLE.values() for name in names}


def clear_gaps(im, low, high):
    """接近白色的地方變透明，顏色換成旁邊的，縮小後才不會有白邊。
    和白色的差距在 low 以下全透明，high 以上不動"""
    px = np.asarray(im).astype(float)
    solid = np.clip((np.linalg.norm(px[..., :3] - 255, axis=2) - low) / (high - low), 0, 1)
    near = nd.distance_transform_edt(solid < 1, return_distances=False, return_indices=True)
    color = px[..., :3][near[0], near[1]]
    return Image.fromarray(np.dstack([color, px[..., 3] * solid]).round().astype("uint8"), "RGBA")


def clear_glow(im, low, high):
    """只清和外面相連的偏黃光暈，火焰裡面和蠟燭的反光不動"""
    cleared = np.asarray(clear_gaps(im, low, high))
    px = np.asarray(im).astype(int)
    outside = px[..., 3] == 0
    warm = px[..., 1] >= px[..., 2] - 3
    areas, _ = nd.label((cleared[..., 3] < px[..., 3]) & warm | outside)
    glow = np.isin(areas, np.setdiff1d(np.unique(areas[outside]), [0]))
    return Image.fromarray(np.where(glow[..., None], cleared, np.asarray(im)), "RGBA")


def round_base(im, depth=0.09):
    """把平切的身體底部修成圓弧"""
    px = np.asarray(im).astype(float)
    h, w = px.shape[:2]
    xs = np.flatnonzero((px[round(h * 0.86):, :, 3] > 127).any(0))  # 連手肘一起算，才不會切出直角
    middle, half = (xs[0] + xs[-1]) / 2, (xs[-1] - xs[0]) / 2
    side = np.clip(np.abs(np.arange(w) - middle) / half, 0, 1)
    base = h - 2 - depth * h * (1 - np.sqrt(1 - side ** 2))
    px[..., 3] *= np.clip(base - np.arange(h)[:, None], 0, 1)
    return Image.fromarray(px.round().astype("uint8"), "RGBA")


def save(img, name):
    if name in HALF_BODY:  # 下面補一條白邊，去背時才分得出身體的下緣
        img = np.pad(img[:-2], ((0, 8), (0, 0), (0, 0)), constant_values=255)
    im = img if isinstance(img, Image.Image) else cut_out(img, holes=name not in SOLID)
    if name in HALF_BODY:
        im = round_base(im)
    if name in GAPS:
        im = clear_gaps(im, *GAPS[name])
    if name in GLOW:
        im = clear_glow(im, *GLOW[name])
    scale = SIZE * (1 - 2 * MARGIN) / max(im.size)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    square = Image.new("RGBA", (SIZE, SIZE))
    square.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    save_atomic(square, ROOT / f"public/words/{name}.webp", quality=90, method=6)


def quarters(img, code):
    h, w = (n // 2 for n in img.shape[:2])
    # 切線上必須是白底，否則會把東西切斷
    top = h + 2 if code in BUSTS else h - 4
    seam = np.concatenate([img[top:h + 4].reshape(-1, 3), img[:, w - 4:w + 4].reshape(-1, 3)])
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
