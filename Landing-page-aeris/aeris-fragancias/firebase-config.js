// Configuración de Firebase para Aeris Fragancias (Proyecto: fragancias-aeris)
const firebaseConfig = {
  apiKey: "AIzaSyD-fNDqgiOHnxCCE5LQ0R5eo9pjQ_XRX7c",
  authDomain: "fragancias-aeris.firebaseapp.com",
  projectId: "fragancias-aeris",
  storageBucket: "fragancias-aeris.firebasestorage.app",
  messagingSenderId: "242051938281",
  appId: "1:242051938281:web:06c94153c3ebe231edfd78",
  measurementId: "G-17RQ71TWP9"
};

// Inicializar Firebase (SDK compat v10)
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();
const auth = firebase.auth();
