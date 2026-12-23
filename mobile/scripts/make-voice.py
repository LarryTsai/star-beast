"""
用開源語音模型 Kokoro 產生精靈的英文語音，輸出到 assets/voice，並重寫 src/platform/recordings.ts。

台詞在 docs/voice-en/lines-en.json，單字在 src/features/vocabulary/words.json；
數星星的 number-1 到 number-200 由這裡產生。
需要 kokoro-onnx、lameenc、scipy，以及模型檔 kokoro-v1.0.int8.onnx、voices-v1.0.bin
（https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0，Apache 2.0）。

  python scripts/make-voice.py <模型資料夾> [只產生這個開頭的檔案，例如 word- 或 find] [--missing 只產生還沒有的]
"""

import json
import pathlib
import subprocess
import sys

import lameenc
import numpy as np
from kokoro_onnx import Kokoro
from scipy.signal import resample

VOICE = "af_heart"
# 公主用另一個聲音，聽得出來是誰在說話
PRINCESS_VOICE = "af_bella"
# 聖誕老公公用低沉的男聲，不調高音調；santaThanks 是小星獸回話，用小星獸的聲音
SANTA_VOICE = "am_santa"
SANTA_LINES = ("santaHello-", "santaDance-", "santaGift-", "santaRest-")
# 先放慢再加快播放：音調提高約 12%，語速維持原本
PITCH = 1.12
SPEED = 0.9
# 單字、加減法題目和公主的請求唸慢一點，孩子才跟得上
WORD_SPEED = 0.75
HIGHEST_NUMBER = 200
TARGET_RMS = 0.1

app = pathlib.Path(__file__).resolve().parent.parent
lines = json.loads((app.parent / "docs/voice-en/lines-en.json").read_text(encoding="utf-8"))

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def number_words(n: int) -> str:
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
    rest = n % 100
    return ONES[n // 100] + " hundred" + ("" if rest == 0 else " and " + number_words(rest))


for n in range(1, HIGHEST_NUMBER + 1):
    lines[f"number-{n}"] = number_words(n).capitalize() + "!"

words = json.loads((app.parent / "src/features/vocabulary/words.json").read_text(encoding="utf-8"))
for group, entries in words.items():
    for entry in entries:
        name = f"{group}-{entry['en'].lower().replace(' ', '-')}"
        lines[f"word-{name}"] = f"{entry['en']}. {entry['say']}"
        if "ask" in entry:
            lines[f"find-{name}"] = entry["ask"]

missing_only = "--missing" in sys.argv
args = [a for a in sys.argv if a != "--missing"]
only = args[2] if len(args) > 2 else ""
model_dir = pathlib.Path(args[1])
tts = Kokoro(str(model_dir / "kokoro-v1.0.int8.onnx"), str(model_dir / "voices-v1.0.bin"))
out = app / "assets/voice"
out.mkdir(parents=True, exist_ok=True)

report = []
for line_id, text in lines.items():
    if not line_id.startswith(only):
        continue
    if missing_only and (out / f"{line_id}.mp3").exists():
        continue
    speed = WORD_SPEED if line_id.startswith(("word-", "find-", "quest-ask-", "math-")) else SPEED
    santa = line_id.startswith(SANTA_LINES)
    voice = SANTA_VOICE if santa else PRINCESS_VOICE if line_id.startswith(("princess-", "dress-", "quest-")) else VOICE
    samples, rate = tts.create(text, voice=voice, speed=speed, lang="en-us")
    audio = np.asarray(samples, dtype=np.float64)
    # 去掉前後空白，留 30 毫秒避免切到字
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    pad = int(rate * 0.03)
    audio = audio[max(loud[0] - pad, 0) : loud[-1] + pad]
    if not santa:
        audio = resample(audio, int(len(audio) / PITCH))
    # 每句音量一致，峰值不超過 0.9
    audio *= min(TARGET_RMS / np.sqrt(np.mean(audio**2)), 0.9 / np.abs(audio).max())
    fade = int(rate * 0.01)
    audio[:fade] *= np.linspace(0, 1, fade)
    audio[-fade:] *= np.linspace(1, 0, fade)

    encoder = lameenc.Encoder()
    encoder.set_bit_rate(48)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    pcm = (audio * 32767).astype(np.int16).tobytes()
    (out / f"{line_id}.mp3").write_bytes(encoder.encode(pcm) + encoder.flush())
    report.append((line_id, round(len(audio) / rate, 2), round(float(np.abs(audio).max()), 2), text))

subprocess.run([sys.executable, str(app / "scripts/pack-voice.py")], check=True)

for row in report:
    print(*row, sep="\t")
