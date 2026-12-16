import { Asset } from "expo-asset";
import { PACKED, PACKS } from "./recordings";

const packs = new Map<string, Promise<ArrayBuffer>>();
const sounds = new Map<string, string>();

/** 網頁版只用來預覽；沒有檔案系統，改放在記憶體 */
export async function unpackVoice(id: string): Promise<string> {
  const [group, start, size] = PACKED[id]!;
  let uri = sounds.get(id);
  if (!uri) {
    const load = packs.get(group) ?? fetch(Asset.fromModule(PACKS[group]).uri).then((r) => r.arrayBuffer());
    packs.set(group, load);
    const bytes = (await load).slice(start, start + size);
    uri = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
    sounds.set(id, uri);
  }
  return uri;
}
