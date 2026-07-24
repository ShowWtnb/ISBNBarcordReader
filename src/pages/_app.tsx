import '@/styles/globals.css'
import type { AppProps } from 'next/app'
// import firebase from "firebase/compat/app";
// import "firebase/compat/auth";
// import { useEffect, useState } from "react";
// // import { signIn, signOut } from '@/libs/Firebase/components/init';
// import { FirebaseAuthProvider } from '@/libs/Firebase/components/auth';
// import { auth, signIn, signOut } from '@/libs/Firebase/components/init';
// import { addDoc, collection, getDocs, getFirestore } from 'firebase/firestore';
// import { firebaseApp } from '../libs/Firebase/components/init';

// type dataType = {
//   name: string;
// };

// const TARGET_COLLECTION_NAME = 'NotionAPI'

export default function App({ Component, pageProps }: AppProps) {
  // const [user, setUser] = useState(null);
  // useEffect(() => {
  //   firebase.auth().onAuthStateChanged(async (user: any) => {
  //     console.log('firebase user', user);
  //     setUser(user);
  //   });
  // }, []);

  // const [data, setData] = useState<dataType[]>();
  // useEffect(() => {
  //   const firebase = async () => {
  //     try {
  //       console.log('firebase auth?.currentUser?.uid', auth?.currentUser?.uid);
  //       const db = getFirestore(firebaseApp);
  //       console.log('firebase db', db.toJSON);
  //       // db.collection(TARGET_COLLECTION_NAME).where(request.auth.uid == resource.data.author)
  //       const col = collection(db, TARGET_COLLECTION_NAME);
  //       console.log('firebase col', col);
  //       const querySnapshot = await getDocs(col);
  //       console.log('firebase querySnapshot', querySnapshot);
  //       const ret: any = [];
  //       querySnapshot.forEach((doc) => {
  //         console.log('firebase ret', ret);
  //         ret.push(doc.data());
  //       });
  //       setData(ret);
  //     } catch (error) {
  //       console.log('firebase read error', error);
        
  //     }
  //     // try {
  //     //   console.log('firebase add auth?.currentUser?.uid', auth?.currentUser?.uid);
  //     //   const db = getFirestore(firebaseApp);
  //     //   console.log('firebase add db', db.toJSON);
  //     //   const col = collection(db, TARGET_COLLECTION_NAME);
  //     //   console.log('firebase add col', col);
  //     //   await addDoc(col, { API_TOKEN: 'data', DB_ID: 'D_DB', userId: auth?.currentUser?.uid });
  //     //   console.log('firebase add success!' + data + '(please reload)');
  //     // } catch (error) {
  //     //   console.log('firebase add error', error);
  //     // }
  //   };
  //   firebase();
  // }, [user]);


  return (
    <>
      <Component {...pageProps}
        // user={user}
        // signIn={signIn}
        // signOut={signOut}
      />
    </>
    // <FirebaseAuthProvider>
    //   <Component {...pageProps}
    //     user={user}
    //   // signIn={signIn} 
    //   // signOut={signOut}
    //   />
    // </FirebaseAuthProvider>
  )
}
