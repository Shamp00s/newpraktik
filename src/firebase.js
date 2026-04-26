import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // Добавлено

const firebaseConfig = { 
    apiKey: "AIzaSyDKx-jg_UgkDJJnkmU6Cyo1EGufQtUFFg0", 
    authDomain: "knizhencia.firebaseapp.com", 
    projectId: "knizhencia", 
    storageBucket: "knizhencia.firebasestorage.app", 
    messagingSenderId: "758905638656", 
    appId: "1:758905638656:web:ec62a787fcfd62f28cede5" 
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app); // Добавлено