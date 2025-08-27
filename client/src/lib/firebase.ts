import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyC1o4Ri2mnChwxbSY0MdpWGvVu61lyt7_Y",
  authDomain: "e-bachatgat-aa9c3.firebaseapp.com",
  projectId: "e-bachatgat-aa9c3",
  storageBucket: "e-bachatgat-aa9c3.firebasestorage.app",
  messagingSenderId: "641349981488",
  appId: "1:641349981488:web:0ae900901d6b843887e4f5",
  measurementId: "G-LZDXFBYBWW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

export default app;
