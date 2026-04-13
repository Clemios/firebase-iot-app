# iot-firebase-dashboard

Real-time IoT dashboard built with React + Vite. Displays sensor readings and device status from Firebase, fed by the [mqtt-to-http](../mqtt-to-http) MQTT bridge running on a Raspberry Pi.

## Architecture

```
Raspberry Pi (mqtt-to-http)
  └── MQTT broker (aedes)
        ├── Firestore  ──► sensor_data / device_status (history)
        └── Realtime DB ──► sensors/latest / devices/status (live state)
                                        │
                              [this web app]
                           reads both in real-time
```

## Getting started

### 1. Create a Firebase Web App

In the [Firebase console](https://console.firebase.google.com), go to:
**Project settings → Your apps → Add app → Web**

Copy the generated config object — you'll need it in the next step.

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in `.env` with the values from your Firebase web app config:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_DATABASE_URL=https://iot-ynov-toulouse-default-rtdb.europe-west1.firebasedatabase.app
```

### 3. Set Firebase security rules

The dashboard reads data without authentication. Make sure your rules allow it.

**Firestore** (`Firestore Database → Rules`):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
    }
  }
}
```

**Realtime Database** (`Realtime Database → Rules`):
```json
{
  "rules": {
    ".read": true,
    ".write": false
  }
}
```

### 4. Install and run

```bash
npm install
npm run dev
```

The app is available at `http://localhost:5173`.

## Project structure

```
firebase-app/
├── .env.example              Environment variable template
├── index.html                HTML entry point
├── vite.config.js            Vite configuration
├── tailwind.config.js        Tailwind CSS configuration
└── src/
    ├── firebase.js           Firebase app initialization (Firestore + RTDB)
    ├── App.jsx               Root layout component
    ├── index.css             Tailwind directives
    ├── hooks/
    │   ├── useRtdb.js        Hook: real-time listener on a Realtime DB path
    │   └── useFirestore.js   Hook: real-time listener on a Firestore collection
    ├── utils/
    │   └── rtdb.js           Helpers: flatten nested RTDB data, format values
    └── components/
        ├── Header.jsx        App header with live indicator
        ├── DevicePanel.jsx   Device status cards (from RTDB devices/status)
        ├── SensorGrid.jsx    Sensor reading cards (from RTDB sensors/latest)
        └── HistoryFeed.jsx   Tabbed history table (from Firestore, last 30 entries)
```

## Firebase data sources

| Component | Source | Path / Collection |
|-----------|--------|-------------------|
| `SensorGrid` | Realtime DB | `sensors/latest` |
| `DevicePanel` | Realtime DB | `devices/status` |
| `HistoryFeed` (sensors tab) | Firestore | `sensor_data` |
| `HistoryFeed` (devices tab) | Firestore | `device_status` |

All listeners are real-time — the UI updates automatically as new MQTT messages arrive on the Pi.

## Build for production

```bash
npm run build   # outputs to dist/
npm run preview # preview the production build locally
```
