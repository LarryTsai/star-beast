"""
用程式合成背景音樂，輸出可以無縫循環的 assets/music/<名稱>.wav：

- home：首頁，音樂盒風格的輕柔曲子
- bedroom：房間，慢慢搖的搖籃曲
- garden：花園，陶笛旋律加上小鳥叫聲
- space：太空，飄浮的長音和帶回音的星光
- forest：森林，拇指琴和敲木頭的節奏
- sea：海邊，烏克麗麗加上海浪聲
- lunarNewYear：農曆新年，熱鬧的古箏加鑼鼓
- lantern：元宵節，溫柔的笛子，像提著燈籠散步
- childrensDay：兒童節，蹦蹦跳跳的玩具樂隊
- dragonBoat：端午節，划龍舟的鼓聲和笛子
- moonFestival：中秋節，安靜的古箏、月光和蟲鳴
- halloween：萬聖節，踮腳尖的搗蛋小調，有貓頭鷹和小幽靈，可愛不嚇人
- christmas：聖誕節，雪橇鈴、鐘琴和遠遠的鐘聲
- encyclopedia：圖鑑，慢一點、帶著好奇感的分解和弦
- visit：串門子，輕快有彈性的木琴
- evolution：進化典禮，莊嚴又帶點魔法感，豎琴般的上行琶音
- gift：開禮物，踮著腳尖的木琴加上閃亮的音樂盒，結尾往上爬製造期待
- princess：公主，舞會上的華爾滋，弦樂加鋼片琴，中段像在轉圈圈

不用任何外部音檔，沒有授權問題。想改旋律或和弦，改下面 TRACKS 裡的設定後重跑：
  python scripts/make-music.py [只產生這一首，例如 princess]
"""

import pathlib
import sys
import wave
from dataclasses import dataclass
from typing import Callable

import numpy as np
from scipy.signal import lfilter

RATE = 24000
MAX_LOUDNESS = 0.18
FOLDER = pathlib.Path(__file__).resolve().parent.parent / "assets/music"

# 和弦：(低音, 和弦音)，以 MIDI 音高表示，60 是中央 C
C, Am, F, G = (48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])
Dm, Em, G7 = (38, [57, 62, 65]), (40, [55, 59, 64]), (43, [55, 59, 65])
Bb, Gm, Cf = (46, [58, 62, 65]), (43, [55, 58, 62]), (48, [55, 60, 64])
D = (50, [54, 57, 62])
A = (45, [57, 61, 64])
Bm, E7 = (47, [54, 59, 62]), (40, [56, 59, 62])
# 進化典禮用比較高、明亮的和弦位置
Dh, Ah, Bmh, Gh = (50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])

# 太空用的和弦，低音不動、上面的音慢慢漂移
Fmaj, GoF, Em7, Am7 = (41, [57, 60, 64, 67]), (41, [59, 62, 67]), (40, [55, 59, 62, 67]), (45, [55, 60, 64])

Chord = tuple[int, list[int]]
# 旋律：每小節一串 (音高, 幾個八分音符)，None 是休止
Bar = list[tuple[int | None, int]]


def hz(pitch: int) -> float:
    return 440 * 2 ** ((pitch - 69) / 12)


def music_box(pitch: int, level: float) -> np.ndarray:
    f = hz(pitch)
    t = np.arange(int(2.5 * RATE)) / RATE
    tone = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
    tone += 0.08 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 12)  # 金屬簧片的亮音
    attack = np.minimum(t / 0.004, 1)
    return level * tone * attack * np.exp(-t * 2.2)


def marimba(pitch: int, level: float) -> np.ndarray:
    f = hz(pitch)
    t = np.arange(int(1.2 * RATE)) / RATE
    tone = np.sin(2 * np.pi * f * t) + 0.12 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 20)
    return level * tone * np.minimum(t / 0.003, 1) * np.exp(-t * 6)


def felt(pitch: int, level: float) -> np.ndarray:
    """隔著毛氈敲的鋼琴，起音柔、沒有亮音"""
    f = hz(pitch)
    t = np.arange(int(2.5 * RATE)) / RATE
    tone = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4)
    return level * tone * np.minimum(t / 0.02, 1) * np.exp(-t * 1.8)


def ocarina(pitch: int, level: float) -> np.ndarray:
    f = hz(pitch)
    t = np.arange(int(1.4 * RATE)) / RATE
    vibrato = 0.02 * np.minimum(t / 0.4, 1) * np.sin(2 * np.pi * 5 * t)
    tone = np.sin(2 * np.pi * f * t + vibrato * 8) + 0.12 * np.sin(2 * np.pi * 2 * f * t)
    return level * tone * np.minimum(t / 0.04, 1) * np.exp(-t * 2) * np.clip((1.4 - t) / 0.2, 0, 1)


def starlight(pitch: int, level: float) -> np.ndarray:
    """玻璃般的長音，帶兩次越來越小的回音"""
    f = hz(pitch)
    t = np.arange(int(3 * RATE)) / RATE
    tone = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.005 * f * t) * np.exp(-t * 2)
    note = level * tone * np.minimum(t / 0.06, 1) * np.exp(-t * 1.5) * np.clip((3 - t) / 0.3, 0, 1)
    gap = int(0.5 * RATE)
    out = np.zeros(len(note) + 2 * gap)
    for echo, gain in enumerate((1, 0.4, 0.16)):
        out[echo * gap : echo * gap + len(note)] += gain * note
    return out


def kalimba(pitch: int, level: float) -> np.ndarray:
    f = hz(pitch)
    t = np.arange(int(1.6 * RATE)) / RATE
    tone = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2.9 * f * t) * np.exp(-t * 18)
    return level * tone * np.minimum(t / 0.003, 1) * np.exp(-t * 3.5)


def ukulele(pitch: int, level: float) -> np.ndarray:
    f = hz(pitch)
    t = np.arange(int(1.3 * RATE)) / RATE
    tone = sum(np.sin(2 * np.pi * n * f * t) / n**1.4 * np.exp(-t * (3 + 2 * n)) for n in range(1, 6))
    return level * tone * np.minimum(t / 0.003, 1)


def chirp(hz_from: float, hz_to: float, seconds: float, level: float) -> np.ndarray:
    """往上或往下滑的短音，用來做鳥叫"""
    t = np.arange(int(seconds * RATE)) / RATE
    phase = 2 * np.pi * (hz_from * t + (hz_to - hz_from) * t**2 / (2 * seconds))
    return level * np.sin(phase) * np.sin(np.pi * t / seconds) ** 2


def noise(seconds: float, smooth: float, level: float) -> np.ndarray:
    """濾過的雜訊，慢慢變大再變小；亂數種子固定，每次產生都一樣"""
    raw = np.random.default_rng(7).standard_normal(int(seconds * RATE))
    soft = lfilter([1 - smooth], [1, -smooth], raw)
    return level * soft / np.abs(soft).max() * np.sin(np.pi * np.arange(len(soft)) / len(soft)) ** 2


def reed(pitch: int, level: float) -> np.ndarray:
    """短短的木管音，只有奇數泛音，聽起來調皮又有點神秘"""
    f = hz(pitch)
    t = np.arange(int(0.9 * RATE)) / RATE
    vibrato = 0.15 * np.minimum(t / 0.25, 1) * np.sin(2 * np.pi * 6 * t)
    tone = sum(np.sin(n * (2 * np.pi * f * t + vibrato)) / n**1.6 for n in (1, 3, 5))
    return level * tone * np.minimum(t / 0.015, 1) * np.exp(-t * 3) * np.clip((0.9 - t) / 0.15, 0, 1)


def glockenspiel(pitch: int, level: float) -> np.ndarray:
    f = hz(pitch)
    t = np.arange(int(2 * RATE)) / RATE
    tone = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 9)
    return level * tone * np.minimum(t / 0.002, 1) * np.exp(-t * 3)


def sleigh_bell(level: float) -> np.ndarray:
    """一把小鈴鐺同時搖一下：高頻雜訊加幾個不和諧的高音"""
    t = np.arange(int(0.16 * RATE)) / RATE
    raw = np.random.default_rng(7).standard_normal(len(t))
    hiss = raw - lfilter([0.4], [1, -0.6], raw)
    ring = sum(np.sin(2 * np.pi * f * t) for f in (4300, 5270, 6410, 7350)) / 4
    return level * (0.25 * hiss + ring) * np.minimum(t / 0.003, 1) * np.exp(-t * 28)


def church_bell(pitch: int, level: float) -> np.ndarray:
    f = hz(pitch)
    t = np.arange(int(4 * RATE)) / RATE
    partials = ((0.5, 0.5, 0.8), (1, 1, 1), (1.19, 0.5, 1.4), (1.5, 0.3, 1.8), (2, 0.5, 2.2), (2.74, 0.2, 4))
    tone = sum(gain * np.sin(2 * np.pi * ratio * f * t) * np.exp(-t * decay) for ratio, gain, decay in partials)
    return level * tone * np.minimum(t / 0.004, 1) * np.clip((4 - t) / 0.5, 0, 1)


def guzheng(pitch: int, level: float) -> np.ndarray:
    """撥弦後音高微微滑到定位，餘音較長"""
    f = hz(pitch)
    t = np.arange(int(2.2 * RATE)) / RATE
    phase = 2 * np.pi * f * (t - 0.012 * 0.05 * (1 - np.exp(-t / 0.05)))
    tone = sum(np.sin(n * phase) / n**1.2 * np.exp(-t * (1.8 + 1.3 * n)) for n in range(1, 7))
    return level * tone * np.minimum(t / 0.002, 1) * np.clip((2.2 - t) / 0.3, 0, 1)


def bamboo_flute(pitch: int, level: float) -> np.ndarray:
    f = hz(pitch)
    t = np.arange(int(1.6 * RATE)) / RATE
    vibrato = 0.2 * np.minimum(t / 0.5, 1) * np.sin(2 * np.pi * 5.5 * t)
    phase = 2 * np.pi * f * t + vibrato
    tone = np.sin(phase) + 0.35 * np.sin(2 * phase) + 0.12 * np.sin(3 * phase)
    return level * tone * np.minimum(t / 0.03, 1) * np.exp(-t * 1.8) * np.clip((1.6 - t) / 0.25, 0, 1)


def drum(level: float) -> np.ndarray:
    """大鼓；音高不放太低，手機喇叭才聽得到"""
    t = np.arange(int(0.45 * RATE)) / RATE
    phase = 2 * np.pi * (130 * t + 110 * 0.04 * (1 - np.exp(-t / 0.04)))
    skin = lfilter([0.3], [1, -0.7], np.random.default_rng(7).standard_normal(len(t)))
    return level * (np.sin(phase) * np.exp(-t * 9) + 0.4 * skin * np.exp(-t * 60)) * np.minimum(t / 0.002, 1)


def cymbal(level: float, decay: float) -> np.ndarray:
    t = np.arange(int(0.7 * RATE)) / RATE
    raw = np.random.default_rng(11).standard_normal(len(t))
    hiss = raw - lfilter([0.4], [1, -0.6], raw)
    metal = sum(np.sin(2 * np.pi * f * t) for f in (2130, 3170, 4390, 5830)) / 4
    return level * (0.3 * hiss + metal) * np.minimum(t / 0.002, 1) * np.exp(-t * decay) * np.clip((0.7 - t) / 0.1, 0, 1)


def gong(level: float) -> np.ndarray:
    t = np.arange(int(2.5 * RATE)) / RATE
    partials = ((1, 1, 1.6), (1.48, 0.6, 2), (2.09, 0.5, 2.5), (2.83, 0.35, 3.5))
    tone = sum(gain * np.sin(2 * np.pi * ratio * 262 * t) * np.exp(-t * decay) for ratio, gain, decay in partials)
    return level * tone * np.minimum(t / 0.02, 1) * np.clip((2.5 - t) / 0.3, 0, 1)


def ballroom(pitch: int, level: float) -> np.ndarray:
    """鋼片琴的亮音疊上慢慢湧出來的弦樂，像舞會上的樂團"""
    f = hz(pitch)
    t = np.arange(int(1.7 * RATE)) / RATE
    vibrato = 0.18 * np.minimum(t / 0.4, 1) * np.sin(2 * np.pi * 5.3 * t)
    bow = sum(np.sin(n * (2 * np.pi * f * t + vibrato)) / n**2 for n in range(1, 5))
    bow *= np.minimum(t / 0.09, 1) * np.exp(-t * 1.6) * np.clip((1.7 - t) / 0.4, 0, 1)
    celesta = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 10)
    celesta *= np.minimum(t / 0.003, 1) * np.exp(-t * 3.5)
    return level * (0.6 * bow + 0.6 * celesta) * np.clip((1.7 - t) / 0.1, 0, 1)


def pad(pitches: list[int], seconds: float, level: float) -> np.ndarray:
    t = np.arange(int((seconds + 0.8) * RATE)) / RATE
    tone = sum(
        np.sin(2 * np.pi * hz(p) * (1 + side * 0.002) * t) for p in pitches for side in (-1, 1)
    )
    envelope = np.minimum(t / 0.4, 1) * np.clip((seconds + 0.8 - t) / 0.8, 0, 1)
    return level * tone * envelope


def bass(pitch: int, level: float, decay: float = 2.5) -> np.ndarray:
    t = np.arange(int(1.6 * RATE)) / RATE
    tone = np.sin(2 * np.pi * hz(pitch) * t) + 0.3 * np.sin(2 * np.pi * 2 * hz(pitch) * t)
    return level * tone * np.minimum(t / 0.01, 1) * np.exp(-t * decay)


def fifth_below(root: int) -> int:
    return root + 7 if root < 43 else root - 5


@dataclass
class Track:
    name: str
    bpm: int
    chords: list[Chord]
    melody: list[Bar]
    lead: Callable[[int, float], np.ndarray]
    lead_level: float
    reverb: float
    # 每小節的伴奏：(加入聲音的函式, 小節開頭秒數, 八分音符秒數, 和弦)
    accompany: Callable[[Callable[[float, np.ndarray], None], float, float, Chord], None]
    # 一小節幾個八分音符：四拍是 8，三拍（華爾滋）是 6
    bar_length: int = 8


def home_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.035))
    add(start, bass(root, 0.22))
    add(start + 4 * eighth, bass(fifth_below(root), 0.15))
    # 小小的亮音點綴在反拍
    for step, tone in ((3, tones[1]), (7, tones[2])):
        add(start + step * eighth, music_box(tone + 24, 0.07))


def encyclopedia_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.03))
    add(start, bass(root, 0.2, decay=1.5))
    # 上下起伏的分解和弦，像在翻一本會發光的書
    arpeggio = [tones[0], tones[1], tones[2], tones[0] + 12, tones[2], tones[1], tones[2], tones[1]]
    for step, tone in enumerate(arpeggio):
        add(start + step * eighth, music_box(tone + 12, 0.06 if step % 2 else 0.08))


def visit_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.02))
    # 蹦恰蹦恰：重拍低音、反拍短和弦
    for step in (0, 4):
        add(start + step * eighth, bass(root, 0.22, decay=5))
    for step in (2, 6):
        add(start + step * eighth, bass(fifth_below(root), 0.16, decay=5))
    for step in (1, 3, 5, 7):
        for tone in tones:
            add(start + step * eighth, marimba(tone, 0.035))


def evolution_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.035))
    add(start, pad([t + 12 for t in tones], eighth * 8, 0.012))  # 高八度的微光
    add(start, bass(root, 0.24, decay=1.8))
    add(start + 4 * eighth, bass(fifth_below(root), 0.16, decay=1.8))
    # 每小節一串往上爬的琶音，像光芒一層層升起
    rising = [tones[0], tones[1], tones[2], tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[0] + 24, tones[1] + 24]
    for step, tone in enumerate(rising):
        add(start + step * eighth, music_box(tone, 0.05 + 0.004 * step))


def gift_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.02))
    # 踮著腳尖走路：每拍一個短短的低音，根音和五度輪流
    for beat in range(4):
        tone = root + 12 if beat % 2 == 0 else fifth_below(root) + 12
        add(start + beat * 2 * eighth, marimba(tone, 0.16))
    # 反拍上的小閃光
    for step, tone in ((1, tones[2]), (5, tones[1])):
        add(start + step * eighth, music_box(tone + 24, 0.06))


def bedroom_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.03))
    add(start, bass(root, 0.16, decay=1.5))
    # 像搖籃一樣來回
    for step, tone in ((0, tones[0]), (2, tones[1]), (4, tones[2]), (6, tones[1])):
        add(start + step * eighth, felt(tone, 0.1))


def garden_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.015))
    for step in (0, 4):
        add(start + step * eighth, bass(root, 0.18, decay=4))
    for step, tone in ((1, tones[0]), (2, tones[1]), (3, tones[2]), (5, tones[0]), (6, tones[1]), (7, tones[2])):
        add(start + step * eighth, ukulele(tone + 12, 0.06))
    # 每次走到 G 和弦，小鳥叫兩聲
    if chord is G:
        for at in (5.5, 6.2):
            add(start + at * eighth, chirp(2600, 3600, 0.09, 0.05))
            add(start + at * eighth + 0.1, chirp(3500, 2800, 0.07, 0.04))


def space_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.04))
    add(start, pad([root + 12], eighth * 8, 0.05))
    for step, tone in ((2, tones[2]), (5, tones[0]), (7, tones[1])):
        add(start + step * eighth, music_box(tone + 24, 0.05))


def forest_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.018))
    for step, tone in ((0, root + 12), (3, tones[0]), (4, fifth_below(root) + 12), (6, tones[1])):
        add(start + step * eighth, marimba(tone, 0.16))
    # 敲木頭
    for step in (2, 6, 7):
        add(start + step * eighth, chirp(1100, 900, 0.035, 0.06 if step == 7 else 0.1))


def sea_accompaniment(add, start, eighth, chord):
    root, tones = chord
    for step in (0, 4):
        add(start + step * eighth, bass(root if step == 0 else fifth_below(root), 0.2, decay=3))
    # 島嶼風的刷弦，每根弦差一點點時間
    for step in (2, 3, 5, 6, 7):
        for string, tone in enumerate(tones):
            add(start + step * eighth + string * 0.012, ukulele(tone + 12, 0.05 if step in (3, 7) else 0.035))
    # 每兩小節一道海浪
    if round(start / (eighth * 8)) % 2 == 0:
        add(start, noise(eighth * 16, 0.85, 0.16))


def halloween_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.015))
    # 踮著腳尖偷偷走，反拍輕輕撥一下
    for step in (0, 2, 4, 6):
        add(start + step * eighth, marimba((root if step % 4 == 0 else fifth_below(root)) + 12, 0.18))
    for step in (3, 7):
        for tone in tones:
            add(start + step * eighth, ukulele(tone, 0.04))
    if chord is A:  # 貓頭鷹：呼、呼——
        add(start + 5 * eighth, chirp(420, 390, 0.14, 0.12))
        add(start + 6 * eighth, chirp(430, 360, 0.4, 0.12))
    if chord is Bb:  # 小幽靈飄過去
        add(start, chirp(450, 900, eighth * 4, 0.04))
        add(start + eighth * 4, chirp(900, 500, eighth * 4, 0.04))


def christmas_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.025))
    for step in (0, 4):
        add(start + step * eighth, bass(root if step == 0 else fifth_below(root), 0.2, decay=3))
    for step in (2, 6):
        for tone in tones:
            add(start + step * eighth, felt(tone, 0.045))
    for step in range(8):
        add(start + step * eighth, sleigh_bell(0.13 if step % 2 == 0 else 0.07))
    # 每四小節遠遠敲一下鐘
    if round(start / (eighth * 8)) % 4 == 0:
        add(start, church_bell(tones[0], 0.09))


def lunar_new_year_accompaniment(add, start, eighth, chord):
    root, tones = chord
    for step in (0, 4):
        add(start + step * eighth, bass(root, 0.18, decay=4))
    for step, tone in ((1, tones[1]), (2, tones[2]), (5, tones[1]), (6, tones[2])):
        add(start + step * eighth, guzheng(tone, 0.07))
    # 咚咚鏘、咚咚鏘
    for step in (0, 1, 4, 5):
        add(start + step * eighth, drum(0.2 if step in (0, 4) else 0.13))
    for step in (2, 6):
        add(start + step * eighth, cymbal(0.11, 14))
    if round(start / (eighth * 8)) % 4 == 0:
        add(start, gong(0.1))


def lantern_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.025))
    add(start, bass(root, 0.16, decay=1.8))
    for step, tone in ((0, tones[0]), (2, tones[1]), (4, tones[2]), (6, tones[1])):
        add(start + step * eighth, guzheng(tone, 0.07))
    # 一盞一盞亮起來的燈籠
    for step, tone in ((3, tones[2]), (7, tones[0])):
        add(start + step * eighth, music_box(tone + 24, 0.05))


def childrens_day_accompaniment(add, start, eighth, chord):
    root, tones = chord
    for step in (0, 2, 4, 6):
        add(start + step * eighth, marimba((root if step % 4 == 0 else fifth_below(root)) + 12, 0.2))
    for step in (1, 3, 5, 7):
        for tone in tones:
            add(start + step * eighth, ukulele(tone + 12, 0.03))
    for step in (2, 6):
        add(start + step * eighth, cymbal(0.05, 40))
    # 玩具哨子
    if round(start / (eighth * 8)) % 4 == 3:
        add(start + 5 * eighth, chirp(900, 1800, 0.16, 0.06))
        add(start + 6 * eighth, chirp(1800, 900, 0.2, 0.06))


def dragon_boat_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.015))
    for step in (0, 4):
        add(start + step * eighth, bass(root, 0.18, decay=4))
    # 大家一起划：咚、咚、咚咚咚
    for step, level in ((0, 0.28), (2, 0.2), (4, 0.28), (5, 0.14), (6, 0.2)):
        add(start + step * eighth, drum(level))
    for step in (3, 7):
        for tone in tones:
            add(start + step * eighth, guzheng(tone, 0.04))
    # 船槳濺起的水花
    add(start + 4 * eighth, noise(eighth * 3, 0.7, 0.08))


def moon_festival_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 8, 0.035))
    add(start, bass(root, 0.14, decay=1.2))
    for step, tone in ((1, tones[0]), (3, tones[1]), (5, tones[2])):
        add(start + step * eighth, felt(tone, 0.07))
    # 草叢裡的小蟲
    if round(start / (eighth * 8)) % 2 == 1:
        for n in range(4):
            add(start + 5 * eighth + n * 0.07, chirp(4100, 4250, 0.045, 0.025))


def princess_accompaniment(add, start, eighth, chord):
    root, tones = chord
    add(start, pad(tones, eighth * 6, 0.022))
    # 蹦、恰、恰
    bar = round(start / (eighth * 6))
    add(start, bass(root if bar % 2 == 0 else fifth_below(root), 0.22, decay=3))
    for step, level in ((2, 0.06), (4, 0.045)):
        for string, tone in enumerate(tones):
            add(start + step * eighth + string * 0.01, felt(tone, level))
    # 每四小節一串往上的豎琴，像裙襬轉開
    if bar % 4 == 3:
        for n, tone in enumerate((tones[0], tones[1], tones[2], tones[0] + 12, tones[1] + 12, tones[2] + 12)):
            add(start + n * eighth, music_box(tone + 12, 0.045 + 0.004 * n))


TRACKS = [
    Track(
        name="lunarNewYear",
        bpm=126,
        chords=[C, Am, C, G, C, Am, F, G, Am, C, F, G, C, Am, G, C],
        melody=[
            [(84, 1), (81, 1), (79, 2), (76, 1), (79, 1), (84, 2)],
            [(81, 1), (84, 1), (81, 1), (79, 1), (76, 4)],
            [(79, 1), (76, 1), (74, 1), (76, 1), (79, 2), (81, 2)],
            [(79, 6), (None, 2)],
            [(84, 1), (81, 1), (79, 2), (76, 1), (79, 1), (84, 2)],
            [(88, 1), (86, 1), (84, 1), (81, 1), (84, 4)],
            [(81, 1), (79, 1), (76, 1), (74, 1), (72, 2), (76, 2)],
            [(74, 6), (None, 2)],
            [(76, 2), (81, 1), (84, 1), (81, 4)],
            [(79, 1), (81, 1), (84, 1), (86, 1), (88, 4)],
            [(86, 1), (84, 1), (81, 2), (84, 1), (81, 1), (79, 2)],
            [(79, 2), (74, 2), (79, 4)],
            [(84, 2), (84, 1), (86, 1), (88, 2), (84, 2)],
            [(81, 1), (84, 1), (81, 1), (79, 1), (76, 2), (79, 2)],
            [(81, 1), (79, 1), (76, 1), (74, 1), (79, 2), (74, 2)],
            [(72, 1), (76, 1), (79, 1), (84, 3), (None, 2)],
        ],
        lead=guzheng,
        lead_level=0.3,
        reverb=0.07,
        accompany=lunar_new_year_accompaniment,
    ),
    Track(
        name="lantern",
        bpm=84,
        chords=[G, Em, Cf, D, G, Em, Cf, D, Em, Cf, D, G],
        melody=[
            [(79, 3), (81, 1), (83, 4)],
            [(81, 1), (79, 1), (76, 2), (74, 4)],
            [(76, 3), (79, 1), (81, 2), (79, 2)],
            [(74, 6), (None, 2)],
            [(79, 3), (81, 1), (83, 2), (86, 2)],
            [(88, 2), (86, 1), (83, 1), (79, 4)],
            [(76, 2), (79, 2), (81, 4)],
            [(81, 6), (None, 2)],
            [(83, 3), (81, 1), (79, 2), (76, 2)],
            [(79, 2), (76, 2), (74, 4)],
            [(74, 2), (76, 1), (79, 1), (81, 2), (74, 2)],
            [(79, 6), (None, 2)],
        ],
        lead=bamboo_flute,
        lead_level=0.2,
        reverb=0.12,
        accompany=lantern_accompaniment,
    ),
    Track(
        name="childrensDay",
        bpm=128,
        chords=[C, G, Am, F, C, G, F, G, F, C, F, C, Dm, G, C, C],
        melody=[
            [(84, 1), (None, 1), (84, 1), (None, 1), (79, 2), (76, 2)],
            [(74, 1), (79, 1), (83, 1), (79, 1), (86, 4)],
            [(84, 1), (None, 1), (81, 1), (None, 1), (76, 2), (72, 2)],
            [(77, 1), (81, 1), (84, 1), (81, 1), (77, 4)],
            [(79, 1), (None, 1), (79, 1), (None, 1), (84, 2), (88, 2)],
            [(86, 1), (84, 1), (83, 1), (81, 1), (79, 4)],
            [(81, 2), (84, 2), (81, 1), (79, 1), (77, 2)],
            [(79, 4), (None, 4)],
            [(81, 1), (None, 1), (81, 1), (84, 1), (81, 2), (77, 2)],
            [(79, 1), (None, 1), (79, 1), (84, 1), (79, 2), (76, 2)],
            [(77, 1), (79, 1), (81, 1), (83, 1), (84, 4)],
            [(88, 2), (84, 2), (79, 4)],
            [(86, 1), (84, 1), (81, 1), (77, 1), (74, 2), (77, 2)],
            [(79, 1), (81, 1), (83, 1), (86, 1), (83, 2), (79, 2)],
            [(84, 2), (79, 2), (88, 2), (84, 2)],
            [(84, 4), (None, 4)],
        ],
        lead=kalimba,
        lead_level=0.34,
        reverb=0.06,
        accompany=childrens_day_accompaniment,
    ),
    Track(
        name="dragonBoat",
        bpm=120,
        chords=[Am, Am, G, Am, F, G, Am, Am, Dm, Am, G, Am, F, G, Am, Am],
        melody=[
            [(81, 2), (81, 1), (84, 1), (81, 2), (79, 2)],
            [(76, 1), (79, 1), (81, 2), (76, 4)],
            [(79, 2), (79, 1), (81, 1), (79, 2), (74, 2)],
            [(76, 6), (None, 2)],
            [(81, 1), (84, 1), (86, 2), (84, 2), (81, 2)],
            [(86, 1), (84, 1), (81, 1), (79, 1), (74, 4)],
            [(76, 2), (79, 2), (81, 4)],
            [(81, 2), (None, 2), (81, 2), (None, 2)],
            [(86, 3), (84, 1), (81, 4)],
            [(84, 3), (81, 1), (76, 4)],
            [(79, 1), (81, 1), (79, 1), (76, 1), (74, 4)],
            [(76, 1), (79, 1), (81, 2), (84, 4)],
            [(84, 1), (86, 1), (84, 1), (81, 1), (84, 2), (86, 2)],
            [(88, 2), (86, 2), (86, 1), (84, 1), (79, 2)],
            [(81, 2), (79, 1), (76, 1), (81, 4)],
            [(81, 6), (None, 2)],
        ],
        lead=bamboo_flute,
        lead_level=0.22,
        reverb=0.07,
        accompany=dragon_boat_accompaniment,
    ),
    Track(
        name="moonFestival",
        bpm=63,
        chords=[G, Em, Cf, D, G, Em, Cf, D, Cf, G, D, G],
        melody=[
            [(74, 4), (79, 4)],
            [(83, 3), (81, 1), (79, 4)],
            [(76, 2), (79, 2), (81, 4)],
            [(81, 2), (79, 2), (74, 4)],
            [(79, 4), (83, 4)],
            [(88, 3), (86, 1), (83, 4)],
            [(79, 2), (81, 2), (76, 4)],
            [(74, 8)],
            [(76, 4), (79, 4)],
            [(83, 2), (81, 2), (79, 4)],
            [(81, 2), (74, 2), (76, 2), (74, 2)],
            [(67, 6), (None, 2)],
        ],
        lead=guzheng,
        lead_level=0.3,
        reverb=0.14,
        accompany=moon_festival_accompaniment,
    ),
    Track(
        name="halloween",
        bpm=112,
        chords=[Dm, Dm, Gm, A, Dm, Bb, Gm, A, F, Cf, Bb, A, Dm, Gm, A, Dm],
        melody=[
            [(74, 1), (None, 1), (77, 1), (None, 1), (81, 2), (77, 2)],
            [(76, 1), (77, 1), (76, 1), (73, 1), (74, 4)],
            [(79, 1), (None, 1), (82, 1), (None, 1), (79, 2), (74, 2)],
            [(76, 2), (73, 2), (69, 4)],
            [(74, 1), (None, 1), (77, 1), (None, 1), (81, 2), (86, 2)],
            [(82, 1), (81, 1), (79, 1), (77, 1), (74, 4)],
            [(79, 2), (77, 1), (76, 1), (74, 2), (70, 2)],
            [(73, 4), (None, 4)],
            [(81, 2), (77, 2), (84, 4)],
            [(82, 1), (79, 1), (76, 2), (79, 4)],
            [(82, 2), (77, 2), (74, 4)],
            [(76, 1), (77, 1), (76, 1), (73, 1), (69, 4)],
            [(74, 1), (None, 1), (77, 1), (None, 1), (81, 2), (77, 2)],
            [(82, 1), (81, 1), (79, 2), (82, 4)],
            [(81, 1), (79, 1), (77, 1), (76, 1), (73, 2), (76, 2)],
            [(74, 4), (None, 4)],
        ],
        lead=reed,
        lead_level=0.26,
        reverb=0.1,
        accompany=halloween_accompaniment,
    ),
    Track(
        name="christmas",
        bpm=116,
        chords=[C, C, F, G, Em, Am, F, G, F, G, Em, Am, F, G, C, C],
        melody=[
            [(79, 2), (84, 1), (83, 1), (84, 2), (79, 2)],
            [(76, 2), (79, 1), (76, 1), (72, 4)],
            [(77, 2), (81, 1), (79, 1), (77, 2), (81, 2)],
            [(79, 6), (None, 2)],
            [(83, 2), (79, 1), (83, 1), (86, 2), (83, 2)],
            [(84, 2), (81, 2), (76, 4)],
            [(81, 1), (84, 1), (81, 1), (77, 1), (79, 2), (77, 2)],
            [(74, 6), (None, 2)],
            [(84, 4), (81, 2), (77, 2)],
            [(86, 4), (83, 2), (79, 2)],
            [(88, 2), (86, 1), (83, 1), (79, 4)],
            [(84, 6), (None, 2)],
            [(81, 2), (84, 2), (81, 2), (77, 2)],
            [(79, 1), (81, 1), (83, 2), (86, 4)],
            [(84, 2), (79, 2), (76, 2), (79, 2)],
            [(84, 6), (None, 2)],
        ],
        lead=glockenspiel,
        lead_level=0.3,
        reverb=0.1,
        accompany=christmas_accompaniment,
    ),
    Track(
        name="bedroom",
        bpm=66,
        chords=[G, Em, Cf, D, G, Em, Cf, D, Cf, G, D, G],
        melody=[
            [(71, 4), (74, 4)],
            [(79, 6), (78, 2)],
            [(76, 4), (72, 4)],
            [(74, 8)],
            [(71, 4), (74, 4)],
            [(79, 4), (83, 4)],
            [(84, 4), (79, 4)],
            [(81, 8)],
            [(79, 4), (76, 4)],
            [(74, 4), (71, 4)],
            [(69, 4), (72, 2), (69, 2)],
            [(67, 6), (None, 2)],
        ],
        lead=felt,
        lead_level=0.32,
        reverb=0.1,
        accompany=bedroom_accompaniment,
    ),
    Track(
        name="garden",
        bpm=108,
        chords=[C, F, C, G, Am, F, G, C, F, C, F, G, Am, F, G, C],
        melody=[
            [(79, 2), (76, 1), (79, 1), (84, 4)],
            [(81, 2), (77, 1), (81, 1), (84, 4)],
            [(79, 1), (81, 1), (79, 1), (76, 1), (72, 2), (76, 2)],
            [(74, 6), (None, 2)],
            [(76, 2), (72, 1), (76, 1), (81, 4)],
            [(81, 1), (79, 1), (77, 2), (81, 4)],
            [(79, 2), (77, 1), (74, 1), (71, 2), (74, 2)],
            [(72, 6), (None, 2)],
            [(84, 2), (81, 2), (77, 4)],
            [(79, 2), (76, 2), (72, 4)],
            [(77, 1), (79, 1), (81, 2), (84, 4)],
            [(83, 2), (79, 2), (None, 4)],
            [(84, 2), (83, 1), (81, 1), (76, 4)],
            [(77, 1), (79, 1), (81, 2), (77, 4)],
            [(79, 1), (81, 1), (83, 2), (86, 2), (83, 2)],
            [(84, 6), (None, 2)],
        ],
        lead=ocarina,
        lead_level=0.24,
        reverb=0.08,
        accompany=garden_accompaniment,
    ),
    Track(
        name="space",
        bpm=60,
        chords=[Fmaj, GoF, Fmaj, GoF, Em7, Am7, Fmaj, GoF, Em7, Am7, Fmaj, GoF],
        melody=[
            [(76, 4), (79, 4)],
            [(83, 6), (None, 2)],
            [(84, 4), (79, 4)],
            [(74, 6), (None, 2)],
            [(79, 2), (83, 2), (86, 4)],
            [(84, 8)],
            [(81, 4), (76, 4)],
            [(79, 6), (None, 2)],
            [(83, 4), (79, 4)],
            [(76, 4), (72, 4)],
            [(69, 2), (72, 2), (76, 4)],
            [(74, 6), (None, 2)],
        ],
        lead=starlight,
        lead_level=0.2,
        reverb=0.16,
        accompany=space_accompaniment,
    ),
    Track(
        name="forest",
        bpm=96,
        chords=[Am, Am, F, G, Am, Dm, F, G, C, G, Am, F, C, G, Am, Am],
        melody=[
            [(76, 1), (None, 1), (76, 1), (79, 1), (81, 2), (76, 2)],
            [(74, 1), (76, 1), (72, 2), (69, 4)],
            [(72, 1), (None, 1), (72, 1), (74, 1), (77, 2), (76, 2)],
            [(74, 4), (71, 2), (None, 2)],
            [(76, 1), (None, 1), (76, 1), (79, 1), (81, 2), (84, 2)],
            [(81, 1), (79, 1), (77, 2), (74, 4)],
            [(77, 1), (76, 1), (74, 1), (72, 1), (69, 2), (72, 2)],
            [(74, 6), (None, 2)],
            [(79, 2), (76, 1), (79, 1), (84, 4)],
            [(83, 1), (81, 1), (79, 2), (74, 4)],
            [(76, 2), (72, 1), (76, 1), (81, 4)],
            [(81, 1), (79, 1), (77, 2), (72, 4)],
            [(79, 2), (76, 1), (79, 1), (84, 2), (79, 2)],
            [(74, 1), (76, 1), (79, 2), (74, 4)],
            [(72, 1), (74, 1), (76, 2), (72, 2), (71, 2)],
            [(69, 6), (None, 2)],
        ],
        lead=kalimba,
        lead_level=0.32,
        reverb=0.09,
        accompany=forest_accompaniment,
    ),
    Track(
        name="sea",
        bpm=88,
        chords=[F, Bb, Cf, F, F, Bb, Cf, Cf, Bb, F, Cf, Dm, Bb, Cf, F, F],
        melody=[
            [(72, 2), (77, 1), (81, 3), (79, 2)],
            [(77, 3), (74, 3), (77, 2)],
            [(76, 2), (79, 1), (84, 3), (82, 2)],
            [(81, 6), (None, 2)],
            [(72, 2), (77, 1), (81, 3), (84, 2)],
            [(86, 3), (82, 3), (77, 2)],
            [(79, 3), (76, 3), (72, 2)],
            [(79, 6), (None, 2)],
            [(82, 3), (81, 1), (77, 2), (74, 2)],
            [(81, 3), (79, 1), (77, 2), (72, 2)],
            [(76, 1), (77, 1), (79, 2), (82, 2), (79, 2)],
            [(81, 4), (77, 4)],
            [(74, 2), (77, 1), (82, 3), (81, 2)],
            [(79, 3), (76, 3), (72, 2)],
            [(77, 6), (None, 2)],
            [(72, 1), (74, 1), (77, 2), (81, 2), (None, 2)],
        ],
        lead=ukulele,
        lead_level=0.34,
        reverb=0.07,
        accompany=sea_accompaniment,
    ),
    Track(
        name="home",
        bpm=88,
        chords=[C, Am, F, G, C, Am, Dm, G, F, G, Em, Am, F, G, C, G7],
        melody=[
            [(76, 2), (79, 2), (76, 1), (74, 1), (72, 2)],
            [(69, 2), (72, 2), (76, 4)],
            [(77, 2), (76, 1), (74, 1), (72, 2), (69, 2)],
            [(71, 2), (74, 2), (79, 4)],
            [(76, 1), (79, 1), (84, 2), (83, 1), (81, 1), (79, 2)],
            [(81, 2), (76, 2), (72, 4)],
            [(74, 2), (77, 2), (81, 1), (79, 1), (77, 2)],
            [(76, 2), (74, 2), (71, 4)],
            [(81, 4), (79, 1), (77, 1), (76, 2)],
            [(74, 2), (79, 2), (83, 4)],
            [(79, 2), (76, 1), (79, 1), (83, 2), (79, 2)],
            [(81, 6), (None, 2)],
            [(84, 2), (81, 2), (77, 2), (81, 2)],
            [(83, 2), (79, 2), (74, 2), (79, 2)],
            [(76, 1), (77, 1), (79, 2), (76, 2), (72, 2)],
            [(74, 4), (71, 2), (None, 2)],
        ],
        lead=music_box,
        lead_level=0.32,
        reverb=0.08,
        accompany=home_accompaniment,
    ),
    Track(
        name="encyclopedia",
        bpm=72,
        chords=[F, Dm, Bb, Cf, F, Am, Bb, Cf, Dm, Am, Bb, F, Gm, Bb, Cf, Cf],
        melody=[
            [(72, 4), (69, 2), (77, 2)],
            [(76, 4), (74, 4)],
            [(74, 2), (77, 2), (82, 4)],
            [(79, 6), (None, 2)],
            [(81, 4), (79, 2), (77, 2)],
            [(76, 4), (72, 4)],
            [(74, 2), (77, 2), (79, 2), (82, 2)],
            [(79, 8)],
            [(77, 4), (81, 4)],
            [(79, 2), (76, 2), (72, 4)],
            [(74, 4), (77, 2), (74, 2)],
            [(72, 8)],
            [(70, 2), (74, 2), (79, 4)],
            [(77, 4), (74, 4)],
            [(76, 2), (79, 2), (84, 4)],
            [(79, 4), (None, 4)],
        ],
        lead=music_box,
        lead_level=0.28,
        reverb=0.12,
        accompany=encyclopedia_accompaniment,
    ),
    Track(
        name="visit",
        bpm=116,
        chords=[G, Cf, D, G, Em, Cf, D, D, G, Cf, G, Em, Cf, D, G, D],
        melody=[
            [(74, 1), (None, 1), (74, 1), (76, 1), (74, 1), (71, 1), (67, 2)],
            [(72, 1), (None, 1), (72, 1), (74, 1), (76, 2), (72, 2)],
            [(74, 1), (78, 1), (81, 2), (78, 1), (76, 1), (74, 2)],
            [(71, 2), (74, 2), (79, 4)],
            [(79, 1), (None, 1), (78, 1), (76, 1), (74, 2), (71, 2)],
            [(72, 1), (76, 1), (79, 2), (76, 2), (72, 2)],
            [(74, 1), (None, 1), (74, 1), (76, 1), (78, 2), (81, 2)],
            [(78, 4), (None, 4)],
            [(83, 1), (None, 1), (81, 1), (79, 1), (81, 2), (79, 2)],
            [(76, 1), (None, 1), (76, 1), (79, 1), (84, 4)],
            [(83, 1), (81, 1), (79, 2), (74, 2), (71, 2)],
            [(76, 4), (None, 2), (71, 2)],
            [(72, 1), (76, 1), (79, 1), (84, 1), (83, 2), (79, 2)],
            [(81, 1), (78, 1), (74, 1), (78, 1), (81, 2), (None, 2)],
            [(79, 2), (74, 2), (71, 2), (74, 2)],
            [(78, 2), (81, 2), (None, 4)],
        ],
        lead=marimba,
        lead_level=0.34,
        reverb=0.06,
        accompany=visit_accompaniment,
    ),
    Track(
        name="evolution",
        bpm=80,
        chords=[Dh, Ah, Bmh, Gh, Dh, Ah, Gh, Ah, Bmh, Gh, Dh, Ah, Gh, Ah, Dh, Dh],
        melody=[
            [(74, 2), (78, 2), (81, 4)],
            [(81, 2), (79, 1), (78, 1), (76, 4)],
            [(74, 2), (78, 2), (83, 4)],
            [(81, 4), (79, 2), (78, 2)],
            [(78, 2), (81, 2), (86, 4)],
            [(85, 2), (83, 1), (81, 1), (76, 4)],
            [(79, 2), (83, 2), (86, 2), (83, 2)],
            [(81, 6), (None, 2)],
            [(83, 4), (81, 2), (78, 2)],
            [(79, 4), (83, 4)],
            [(81, 2), (78, 2), (74, 2), (78, 2)],
            [(76, 6), (None, 2)],
            [(79, 2), (83, 2), (86, 4)],
            [(85, 2), (88, 2), (85, 4)],
            [(86, 6), (81, 2)],
            [(78, 4), (None, 4)],
        ],
        lead=music_box,
        lead_level=0.3,
        reverb=0.14,
        accompany=evolution_accompaniment,
    ),
    Track(
        name="gift",
        bpm=104,
        chords=[F, Bb, Cf, F, Dm, Gm, Cf, Cf],
        melody=[
            [(72, 1), (77, 1), (81, 1), (77, 1), (84, 2), (81, 2)],
            [(82, 1), (None, 1), (81, 1), (79, 1), (77, 2), (74, 2)],
            [(76, 1), (79, 1), (84, 1), (79, 1), (76, 2), (72, 2)],
            [(77, 2), (81, 2), (84, 4)],
            [(86, 1), (84, 1), (81, 1), (77, 1), (74, 2), (77, 2)],
            [(79, 1), (82, 1), (86, 2), (82, 2), (79, 2)],
            [(84, 1), (None, 1), (84, 1), (None, 1), (88, 2), (84, 2)],
            [(79, 1), (81, 1), (82, 1), (84, 1), (None, 4)],
        ],
        lead=music_box,
        lead_level=0.3,
        reverb=0.1,
        accompany=gift_accompaniment,
    ),
    Track(
        name="princess",
        bpm=132,
        chords=[
            G, Bm, Em, Cf, Am, D, G, D, G, Bm, Em, E7, Am, D, G, G,
            Cf, D, Bm, Em, Am, D, G, D, G, Bm, Em, Cf, Am, D, G, G,
        ],
        melody=[
            [(74, 4), (79, 2)],
            [(83, 4), (81, 2)],
            [(79, 4), (76, 2)],
            [(79, 6)],
            [(76, 2), (81, 2), (84, 2)],
            [(83, 2), (81, 2), (78, 2)],
            [(79, 4), (74, 2)],
            [(81, 4), (None, 2)],
            [(74, 4), (79, 2)],
            [(83, 4), (86, 2)],
            [(88, 4), (86, 2)],
            [(83, 2), (80, 2), (83, 2)],
            [(84, 4), (81, 2)],
            [(78, 2), (81, 2), (84, 2)],
            [(83, 2), (81, 2), (79, 2)],
            [(79, 4), (None, 2)],
            [(84, 1), (83, 1), (84, 1), (86, 1), (88, 2)],
            [(86, 4), (81, 2)],
            [(83, 1), (81, 1), (83, 1), (86, 1), (83, 2)],
            [(79, 4), (76, 2)],
            [(81, 1), (79, 1), (81, 1), (84, 1), (88, 2)],
            [(86, 2), (84, 2), (81, 2)],
            [(83, 6)],
            [(81, 2), (78, 2), (74, 2)],
            [(74, 4), (79, 2)],
            [(83, 4), (81, 2)],
            [(79, 4), (83, 2)],
            [(88, 6)],
            [(84, 2), (81, 2), (76, 2)],
            [(78, 2), (81, 2), (86, 2)],
            [(83, 2), (79, 2), (74, 2)],
            [(79, 4), (None, 2)],
        ],
        lead=ballroom,
        lead_level=0.32,
        reverb=0.12,
        accompany=princess_accompaniment,
        bar_length=6,
    ),
]


def render(track: Track) -> np.ndarray:
    eighth = 60 / track.bpm / 2
    length = int(round(eighth * track.bar_length * len(track.chords) * RATE))
    mix = np.zeros(length)

    def add(start: float, sound: np.ndarray) -> None:
        """超過結尾的部分繞回開頭，循環播放時接縫才不會斷掉"""
        first = int(round(start * RATE)) % length
        for offset in range(0, len(sound), length):
            piece = sound[offset : offset + length]
            end = first + len(piece)
            mix[first : min(end, length)] += piece[: length - first]
            if end > length:
                mix[: end - length] += piece[length - first :]

    for bar, (chord, notes) in enumerate(zip(track.chords, track.melody, strict=True)):
        start = bar * eighth * track.bar_length
        assert sum(n for _, n in notes) == track.bar_length, f"{track.name} 第 {bar + 1} 小節長度不對"
        track.accompany(add, start, eighth, chord)
        at = start
        for pitch, eighths in notes:
            if pitch is not None:
                add(at, track.lead(pitch, track.lead_level))
            at += eighths * eighth

    # 簡單的房間殘響；先接成兩圈再取後一圈，殘響也能循環
    twice = np.concatenate([mix, mix])
    wet = np.zeros_like(twice)
    for ms, gain in ((29.7, 0.78), (37.1, 0.76), (41.1, 0.74), (43.7, 0.72)):
        d = int(RATE * ms / 1000)
        wet += lfilter(np.r_[np.zeros(d), 1.0], np.r_[1.0, np.zeros(d - 1), -gain], twice)
    for ms, gain in ((5.0, 0.7), (1.7, 0.7)):
        d = int(RATE * ms / 1000)
        wet = lfilter(np.r_[-gain, np.zeros(d - 1), 1.0], np.r_[1.0, np.zeros(d - 1), -gain], wet)
    out = mix + track.reverb * wet[length:]
    out = out * 0.8 / np.abs(out).max()
    # 長音多的曲子聽起來會特別大聲，平均音量設上限，換場景才不會忽大忽小
    loudness = np.sqrt(np.mean(out**2))
    return out * MAX_LOUDNESS / loudness if loudness > MAX_LOUDNESS else out


FOLDER.mkdir(parents=True, exist_ok=True)
only = sys.argv[1] if len(sys.argv) > 1 else ""
for track in TRACKS:
    if only and track.name != only:
        continue
    out = render(track)
    with wave.open(str(FOLDER / f"{track.name}.wav"), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes((out * 32767).astype("<i2").tobytes())
    seam = abs(out[-1] - out[0])
    loudness = np.sqrt(np.mean(out**2))
    print(f"{track.name}.wav {len(out) / RATE:.1f} 秒，接縫落差 {seam:.4f}，平均音量 {loudness:.3f}")
