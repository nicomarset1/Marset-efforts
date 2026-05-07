const firebaseConfig = {
  apiKey: "AIzaSyC-jBAp7Amcb8VUe5YAdqUt9l1125UMnVA",
  authDomain: "gestion-de-negocios-marset.firebaseapp.com",
  projectId: "gestion-de-negocios-marset",
  storageBucket: "gestion-de-negocios-marset.firebasestorage.app",
  messagingSenderId: "1050982123290",
  appId: "1:1050982123290:web:4fc54876d358946f598ea3"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

let currentUser = null;