// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getDatabase, onValue } from "firebase/database";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCtwXsUiMjX9aY7VR6WWNdq9DyxXpS3MP8",
  authDomain: "codeshastra-346e0.firebaseapp.com",
  projectId: "codeshastra-346e0",
  storageBucket: "codeshastra-346e0.firebasestorage.app",
  messagingSenderId: "530503688603",
  appId: "1:530503688603:web:59b856c11f224a0994413e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore and Storage
const db = getFirestore(app);
const storage = getStorage(app);
const realtimeDb = getDatabase(app)
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

export { db, storage, realtimeDb, onValue };



// npm install firebase
// // Import the functions you need from the SDKs you need
// import { initializeApp } from "firebase/app";
// // TODO: Add SDKs for Firebase products that you want to use
// // https://firebase.google.com/docs/web/setup#available-libraries

// // Your web app's Firebase configuration
// const firebaseConfig = {
//   apiKey: "AIzaSyCtwXsUiMjX9aY7VR6WWNdq9DyxXpS3MP8",
//   authDomain: "codeshastra-346e0.firebaseapp.com",
//   projectId: "codeshastra-346e0",
//   storageBucket: "codeshastra-346e0.firebasestorage.app",
//   messagingSenderId: "530503688603",
//   appId: "1:530503688603:web:59b856c11f224a0994413e"
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);