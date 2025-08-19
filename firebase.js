// firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
   apiKey: "AIzaSyCzTqEFloNuUgpIOnZS3YFqsM4I-4ADILM",
  authDomain: "foodapp-4bca0.firebaseapp.com",
  projectId: "foodapp-4bca0",
  storageBucket: "foodapp-4bca0.firebasestorage.app",
  messagingSenderId: "524989230809",
  appId: "1:524989230809:web:7ac06f245677c2527118c8",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };