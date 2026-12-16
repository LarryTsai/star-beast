import { Asset } from "expo-asset";
import { File, FileMode, Paths } from "expo-file-system";
import { PACKED, PACKS } from "./recordings";

/** 從合併檔取出一個單字的錄音，存成暫存檔後回傳位置；第二次起直接用暫存檔 */
export async function unpackVoice(id: string): Promise<string> {
  const [group, start, size] = PACKED[id]!;
  const pack = await Asset.fromModule(PACKS[group]).downloadAsync();
  // 檔名帶內容代碼，更新錄音後不會播到舊的
  const sound = new File(Paths.cache, `voice-${pack.hash ?? "pack"}-${id}.mp3`);
  // 大小不對代表上次寫到一半就中斷
  if (sound.exists && sound.size === size) return sound.uri;

  if (!pack.localUri) throw new Error(`單字語音還沒準備好：${group}`);
  const reader = new File(pack.localUri).open(FileMode.ReadOnly);
  try {
    reader.offset = start;
    const bytes = reader.readBytesSync(size);
    if (bytes.length !== size) throw new Error(`單字語音不完整：${id}`);
    sound.create({ overwrite: true });
    sound.writeSync(bytes);
  } finally {
    reader.close();
  }
  return sound.uri;
}
