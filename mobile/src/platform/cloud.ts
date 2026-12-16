import AsyncStorage from "@react-native-async-storage/async-storage";
import { isRunningInExpoGo } from "expo";
import { GoogleAuthProvider, initializeAuth, reauthenticateWithCredential, signInWithCredential } from "firebase/auth";
import * as FirebaseAuth from "firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { connectCloud, type CloudClient, type GoogleIdentity } from "@game/cloud/cloudClient";
import { firebaseConfig } from "@game/cloud/firebaseConfig";

/** Firebase 專案自動建立的網頁用戶端編號，會公開在登入網址裡；Android 用它換取登入結果 */
const WEB_CLIENT_ID = "818184453959-rdd48re857vmf0hdt45su85dfd1vvs01.apps.googleusercontent.com";

// 這個函式只有 React Native 版的 firebase/auth 才有，型別檔沒有列出
const { getReactNativePersistence } = FirebaseAuth as unknown as {
  getReactNativePersistence(storage: typeof AsyncStorage): FirebaseAuth.Persistence;
};

async function connect(): Promise<CloudClient> {
  GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });

  async function askGoogle() {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // 家裡常有多個帳號，每次都讓家長自己選
    await GoogleSignin.signOut();
    const response = await GoogleSignin.signIn();
    if (response.type === "cancelled") {
      throw Object.assign(new Error("取消登入"), { code: "user-cancelled" });
    }
    return GoogleAuthProvider.credential(response.data.idToken);
  }

  const identity: GoogleIdentity = {
    auth: (app) => initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) }),
    signIn: async (auth) => (await signInWithCredential(auth, await askGoogle())).user,
    confirm: async (user) => void (await reauthenticateWithCredential(user, await askGoogle())),
    signOut: async () => void (await GoogleSignin.signOut()),
  };
  return connectCloud(firebaseConfig!, identity);
}

/** Expo Go 裡沒有 Google 登入元件，只有安裝正式 App 才能綁定 */
export const connectToCloud = firebaseConfig && !isRunningInExpoGo() ? connect : undefined;
