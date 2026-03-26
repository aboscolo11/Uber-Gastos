# 🚗 DriveFin – Gestor de Gastos para Conductor Uber

App web para administrar ingresos, gastos y kilómetros recorridos diariamente.
Datos guardados en **Firebase Realtime Database** en tiempo real.

## 📁 Estructura del proyecto

```
uber-gastos/
├── index.html              ← Estructura HTML
├── css/
│   └── styles.css          ← Todos los estilos
├── js/
│   ├── firebase-config.js  ← Configuración de Firebase
│   └── app.js              ← Lógica de la aplicación
└── README.md
```

## ✨ Funciones

- 📊 Resumen de ingresos, gastos y ganancia neta del mes
- ⛽ Registro de gastos por categoría
- 🗺️ Registro de km recorridos por día
- 📈 Estadísticas y gráficos de los últimos 7 días
- 🔥 Sincronización en tiempo real con Firebase

## 🚀 Cómo usar en VS Code

1. Abrir la carpeta `uber-gastos/` en VS Code
2. Instalar la extensión **Live Server**
3. Click derecho sobre `index.html` → **Open with Live Server**
4. Se abre en `http://127.0.0.1:5500`

## ⚙️ Reglas de Firebase Realtime Database

En Firebase Console → Realtime Database → Reglas:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

## 🔧 Tecnologías

- HTML5 / CSS3 / JavaScript (ES Modules)
- Firebase Realtime Database SDK v11
