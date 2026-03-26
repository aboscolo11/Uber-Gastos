// ─── firebase-config.js ───────────────────────────────────
// Configuración e inicialización de Firebase Realtime Database

import { initializeApp }   from "https://www.gstatic.com/firebasejs/11.5.0/firebase-app.js";
import { getDatabase, ref } from "https://www.gstatic.com/firebasejs/11.5.0/firebase-database.js";

const firebaseConfig = {
  apiKey:            "AIzaSyBNfSBy17WN4uWsSOy414LeJLdpTh8-j4o",
  authDomain:        "ingresos-uber.firebaseapp.com",
  projectId:         "ingresos-uber",
  databaseURL:       "https://ingresos-uber-default-rtdb.firebaseio.com",
  storageBucket:     "ingresos-uber.firebasestorage.app",
  messagingSenderId: "848710138089",
  appId:             "1:848710138089:web:2a9f362186ae9ede899878"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);

// Referencias a los nodos de la base de datos
// /gastos/{id}    → { amount, cat, desc, date, createdAt }
// /ingresos/{id}  → { amount, km, date, createdAt }
export const gastosRef   = ref(db, 'gastos');
export const ingresosRef = ref(db, 'ingresos');
