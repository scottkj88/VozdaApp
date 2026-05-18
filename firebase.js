import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBZqyeLdQMdmBaslDMNJtqN2Z8g84-LAtg",
  authDomain: "vozdaapp.firebaseapp.com",
  projectId: "vozdaapp",
  storageBucket: "vozdaapp.firebasestorage.app",
  messagingSenderId: "661372678099",
  appId: "1:661372678099:web:14dd3e16997a59b6050926"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
