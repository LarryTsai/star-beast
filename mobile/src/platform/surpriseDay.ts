import AsyncStorage from "@react-native-async-storage/async-storage";

const STORE = "surprise-day";

/** 這支裝置最後一次看小驚喜是哪一天；讀不到時當作還沒看過 */
export async function lastSurpriseDay(): Promise<string | undefined> {
  return (await AsyncStorage.getItem(STORE).catch(() => null)) ?? undefined;
}

export function rememberSurpriseDay(day: string) {
  void AsyncStorage.setItem(STORE, day).catch(() => undefined);
}
