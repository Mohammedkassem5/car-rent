import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCb5j-ujt40oN8_m-BI8F9uojznLsjmIq4",
  authDomain: "car-rent-2ffa6.firebaseapp.com",
  projectId: "car-rent-2ffa6",
  storageBucket: "car-rent-2ffa6.appspot.com",
  messagingSenderId: "110283578273",
  appId: "1:110283578273:web:2bf4f9464ed3a5d3ef89e0",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
