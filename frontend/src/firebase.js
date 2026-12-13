import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyB_M0rXvQaXwrnlssxe5CuDrmGQ4iEx6p4",
  authDomain: "rojgar-mitra-ee969.firebaseapp.com",
  projectId: "rojgar-mitra-ee969",
  storageBucket: "rojgar-mitra-ee969.firebasestorage.app",
  messagingSenderId: "520610867526",
  appId: "1:520610867526:web:61c601e6c4f26cf9441d47",
  measurementId: "G-TCCVKF15DP"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);