// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBHqOWZNpAbTbdHYtTAP5yTocwYcA_Vmxk",
  authDomain: "rwat-c22457612-ca2.firebaseapp.com",
  projectId: "rwat-c22457612-ca2",
  storageBucket: "rwat-c22457612-ca2.firebasestorage.app",
  messagingSenderId: "919037388194",
  appId: "1:919037388194:web:96c490eb11465fd8a07efb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Export so other files can import them
export { app, db };