import type { FirebaseOptions } from "firebase/app";

/**
 * Firebase 主控台給的設定，步驟見 docs/google-login-setup.md。
 * 這些值會公開在網頁裡，本來就不是密碼；資料由 firestore.rules 保護。
 * 改成 undefined 時，遊戲只存在裝置上，家長模式不會出現登入按鈕。
 */
export const firebaseConfig: FirebaseOptions | undefined = {
  apiKey: "AIzaSyBi7G53cc1dpbgFZe35-a77THMNdtFN6-g",
  authDomain: "star-beast.firebaseapp.com",
  projectId: "star-beast",
  storageBucket: "star-beast.firebasestorage.app",
  messagingSenderId: "818184453959",
  appId: "1:818184453959:web:e9e1c8088625f1ef369662",
};
