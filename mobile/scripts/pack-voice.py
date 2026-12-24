"""
把 assets/voice 的單字、數字、加減法和公主語音合併成每個分類一個檔案，並重寫 src/platform/recordings.ts。
Expo 一次更新最多 1000 個檔案，圖片和音樂也算在內，數量多的語音都要合併。

用法：python scripts/pack-voice.py（make-voice.py 跑完會自動執行）
"""
import json
import pathlib

app = pathlib.Path(__file__).resolve().parent.parent
voice = app / "assets/voice"
packs = app / "assets/voice-packs"
packs.mkdir(exist_ok=True)

words = json.loads((app.parent / "src/features/vocabulary/words.json").read_text(encoding="utf-8"))
lines = json.loads((app.parent / "docs/voice-en/lines-en.json").read_text(encoding="utf-8"))
HIGHEST_NUMBER = 200

# 這些開頭的台詞數量多，也各合併成一個檔案
PACKED_LINES = ("math", "princess", "dress", "quest")

single = [i for i in lines if i.split("-")[0] not in PACKED_LINES]
groups = {}
for group, entries in words.items():
    groups[group] = []
    for entry in entries:
        name = f"{group}-{entry['en'].lower().replace(' ', '-')}"
        groups[group] += [f"word-{name}"] + ([f"find-{name}"] if "ask" in entry else [])
for start in PACKED_LINES:
    groups[start] = [i for i in lines if i.split("-")[0] == start]
groups["number"] = [f"number-{n}" for n in range(1, HIGHEST_NUMBER + 1)]

slices = []
for group, ids in groups.items():
    content = bytearray()
    for line_id in ids:
        sound = (voice / f"{line_id}.mp3").read_bytes()
        slices.append((line_id, group, len(content), len(sound)))
        content += sound
    (packs / f"{group}.bin").write_bytes(content)
for old in packs.glob("*.bin"):
    if old.stem not in groups:
        old.unlink()

(app / "src/platform/recordings.ts").write_text(
    'import type { AudioSource } from "expo-audio";\n\n'
    "/* 由 scripts/pack-voice.py 產生，不要手動修改 */\n\n"
    "/** 一句一個檔案的台詞；這裡和 PACKED 都沒有的台詞（例如精靈的名字）用手機內建語音 */\n"
    "export const RECORDINGS: Record<string, AudioSource> = {\n"
    + "".join(f'  "{i}": require("../../assets/voice/{i}.mp3"),\n' for i in single)
    + "};\n\n"
    "/** 單字、數字、加減法和公主語音，每個分類合併成一個檔案 */\n"
    "export const PACKS = {\n"
    + "".join(f'  {g}: require("../../assets/voice-packs/{g}.bin") as number,\n' for g in groups)
    + "};\n\n"
    "/** 每一句在合併檔裡的 [分類, 開始位置, 長度] */\n"
    "export const PACKED: Record<string, readonly [keyof typeof PACKS, number, number]> = {\n"
    + "".join(f'  "{i}": ["{g}", {start}, {size}],\n' for i, g, start, size in slices)
    + "};\n",
    encoding="utf-8",
)
print(f"{len(single)} 個單獨的檔案，{len(slices)} 句合併成 {len(groups)} 個檔案")
