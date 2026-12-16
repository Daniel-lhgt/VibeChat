// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAhPs7adQzZHnmvnm3FrC57fJQVP6m9GiM",
  authDomain: "vibechat-be45d.firebaseapp.com",
  projectId: "vibechat-be45d",
  storageBucket: "vibechat-be45d.firebasestorage.app",
  messagingSenderId: "74054512970",
  appId: "1:74054512970:web:32dbef009061e902b1d1b3",
  measurementId: "G-DCWRW1BJGJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);