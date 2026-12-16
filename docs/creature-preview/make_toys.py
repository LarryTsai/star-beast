"""把玩具和禮物盒做成遊戲用的檔案。在專案根目錄執行：python docs/creature-preview/make_toys.py

需要 pillow、numpy、scipy。輸出 512x512 去背 webp，左右置中、底部貼齊圖片下緣（和原本的 ToyFigure 相同）：
- public/toys/<玩具 id>.webp
- public/toys/gift-<顏色>.webp：同一個禮物盒換緞帶顏色，順序和 GiftBox 的 RIBBONS 相同
"""
import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy import ndimage as nd

from make_props import ROOT, save_atomic, source

OUT = ROOT / "public/toys"
SIZE = 512
TOYS = {
    "ball": "qmmwy6qmmwy6qmmw",
    "balloon": "dxs56vdxs56vdxs5",
    "teddy": "15qn1h15qn1h15qn",
    "car": "wbv40awbv40awbv4",
    "robot": "tb58xhtb58xhtb58",
    "train": "da526023f3e0bf96",
    "piano": "4a736cbf74eec491",
    "tent": "cb586719841185dc",
    "rocket": "15efa52f439adedf",
    "slide": "05a5bbb712d40d64",
    "castle": "09723c8724c83f54",
}
# 看得穿的玩具：車窗、梯子和柱子之間
SEE_THROUGH = {"train", "slide"}
BLOCKS = "40ly1v40ly1v40ly"
GIFT = "ydtpbmydtpbmydtp"
RIBBONS = {"pink": None, "blue": "#7fd0ff", "green": "#a6e07a", "purple": "#c9a7ff", "orange": "#ffb35c"}


def cut_out(img, shadow=False, holes=False):
    dist = np.linalg.norm(img - 255, axis=2)
    white = dist < 14
    if shadow:  # 灰色陰影幾乎沒有彩度
        white |= (img.max(2) - img.min(2)) < 26
    lab, _ = nd.label(white)
    fg = nd.binary_fill_holes(lab != lab[0, 0])
    lab, n = nd.label(fg)
    fg = np.isin(lab, 1 + np.flatnonzero(nd.sum(fg, lab, range(1, n + 1)) > 400))
    if holes:  # 被圍住的白底也挖掉，例如蝴蝶結的洞
        lab, n = nd.label(white & fg)
        fg &= ~np.isin(lab, 1 + np.flatnonzero(nd.sum(white, lab, range(1, n + 1)) > 150))
    depth = nd.distance_transform_edt(fg)
    # 外緣按接近白色的程度做半透明，內側維持不透明
    alpha = np.where(depth > 3, 1.0, np.where(fg, np.clip(dist / 60, 0, 1), 0.0))
    _, (fy, fx) = nd.distance_transform_edt(~(depth > 3), return_indices=True)
    color = np.where((depth > 3)[..., None], img, img[fy, fx])
    im = Image.fromarray(np.dstack([color, alpha * 255]).round().clip(0, 255).astype("uint8"), "RGBA")
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox())


def pixels(code):
    return np.asarray(source(code)).astype(float)


def save(im, name):
    scale = (SIZE - 8) / max(im.size)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    square = Image.new("RGBA", (SIZE, SIZE))
    square.paste(im, ((SIZE - im.width) // 2, SIZE - im.height))
    save_atomic(square, OUT / f"{name}.webp", quality=90, method=6)


def rounded(block, inset=5, radius=34):
    """切掉交界處沾到的隔壁顏色，四角補成圓角"""
    block = block.crop((inset, inset, block.width - inset, block.height - inset))
    big = Image.new("L", (block.width * 4, block.height * 4))
    ImageDraw.Draw(big).rounded_rectangle((0, 0, big.width - 1, big.height - 1), radius * 4, fill=255)
    block.putalpha(ImageChops.multiply(block.getchannel("A"), big.resize(block.size, Image.LANCZOS)))
    return block


def blocks():
    """原圖疊成一直排，拆開改排成下面兩塊、上面一塊"""
    tower = cut_out(pixels(BLOCKS), shadow=True)
    w, third = tower.width, tower.height / 3
    pink, yellow, blue = (tower.crop((0, round(i * third), w, round((i + 1) * third))) for i in range(3))
    pink, yellow, blue = map(rounded, (pink, yellow, blue))
    w, gap, h = pink.width, 4, pink.height
    out = Image.new("RGBA", (w * 2 + gap, h + blue.height - 2))
    out.alpha_composite(blue, (0, h - 2))
    out.alpha_composite(yellow, (w + gap, h - 2))
    out.alpha_composite(pink, ((w + gap) // 2, 0))
    return out


def ribbon(gift, color):
    if color is None:
        return gift
    px = np.asarray(gift).astype(float)
    rgb = px[..., :3]
    # 緞帶的藍比綠多，奶油色盒子則相反
    weight = np.clip((rgb[..., 2] - rgb[..., 1] + 22) / 24, 0, 1)
    light = rgb @ [0.299, 0.587, 0.114]
    level = (light / np.median(light[(weight == 1) & (px[..., 3] == 255)]))[..., None]
    target = np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)], float)
    tinted = np.where(level <= 1, target * level, target + (255 - target) * np.clip((level - 1) * 2, 0, 1))
    out = rgb + (tinted - rgb) * weight[..., None]
    return Image.fromarray(np.dstack([out, px[..., 3]]).round().clip(0, 255).astype("uint8"), "RGBA")


if __name__ == "__main__":
    for name, code in TOYS.items():
        save(cut_out(pixels(code), holes=name in SEE_THROUGH), name)
    save(blocks(), "blocks")
    gift = cut_out(pixels(GIFT), holes=True)
    for name, color in RIBBONS.items():
        save(ribbon(gift, color), f"gift-{name}")
