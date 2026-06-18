import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCddQUJ8ZoP9QHkrzNTf8xn76KuyEoDuZo",
  authDomain: "uvu-import.firebaseapp.com",
  projectId: "uvu-import",
  storageBucket: "uvu-import.firebasestorage.app",
  messagingSenderId: "261137444818",
  appId: "1:261137444818:web:88add13f6f3daaff6d620b",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
