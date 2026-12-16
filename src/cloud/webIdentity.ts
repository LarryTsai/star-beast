import {
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithPopup,
  signInWithPopup,
} from "firebase/auth";
import type { GoogleIdentity } from "./cloudClient";

const provider = new GoogleAuthProvider();
// 家裡常有多個帳號，每次都讓家長自己選
provider.setCustomParameters({ prompt: "select_account" });

export const webIdentity: GoogleIdentity = {
  auth: getAuth,
  signIn: async (auth) => (await signInWithPopup(auth, provider)).user,
  confirm: async (user) => void (await reauthenticateWithPopup(user, provider)),
};
