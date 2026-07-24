import { firebaseConfig } from "../../const";
import firebase from "firebase/compat/app";
import { getApps, getApp, FirebaseOptions, FirebaseApp, initializeApp } from 'firebase/app'
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

// // firebaseApps previously initialized using initializeApp()
// const db = getFirestore();
// connectFirestoreEmulator(db, '127.0.0.1', 8080);

// https://zenn.dev/denham/articles/27ff0c61878644
const app = initializeApp(firebaseConfig)
export const getFirebaseApp = (): FirebaseApp => {
    return !getApps().length ? app : getApp()
}
export const firebaseApp = app

// https://medium.com/@monkeyscript/google-authentication-using-firebase-in-next-js-f83954b4b63d
firebase.initializeApp(firebaseConfig);
export const auth = firebase.auth();
export const provider = new firebase.auth.GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export const signIn = () => auth.signInWithPopup(provider);
export const signOut = () => auth.signOut();