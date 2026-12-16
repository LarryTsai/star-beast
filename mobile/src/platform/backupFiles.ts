import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

/** 開啟系統的分享畫面，由家長決定存到哪裡 */
export const shareBackup = (text: string, name: string) => share(text, name, "application/json");
export const shareText = (text: string, name: string) => share(text, name, "text/plain");

async function share(text: string, name: string, mimeType: string): Promise<void> {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: name });
}

/** 取消選擇時回傳 undefined */
export async function pickBackup(): Promise<string | undefined> {
  const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
  const picked = result.assets?.[0];
  if (!picked) return undefined;
  const file = new File(picked.uri);
  try {
    if (file.size > MAX_BACKUP_BYTES) throw new RangeError("檔案太大");
    return await file.text();
  } finally {
    file.delete();
  }
}
