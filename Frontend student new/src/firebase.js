import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import {getDatabase} from 'firebase/database';
const firebaseConfig = {
  apiKey: "AIzaSyCtwXsUiMjX9aY7VR6WWNdq9DyxXpS3MP8",
  authDomain: "codeshastra-346e0.firebaseapp.com",
  projectId: "codeshastra-346e0",
  storageBucket: "codeshastra-346e0.firebasestorage.app",
  messagingSenderId: "530503688603",
  appId: "1:530503688603:web:59b856c11f224a0994413e"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
export const realtimeDb = getDatabase(app)


export default app;
