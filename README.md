# HabitMonitor 🌿

A beginner-friendly, minimal habit tracker built with **React Native (Expo)**, **AsyncStorage**, **Node.js**, **Express**, and **JWT**.

---

## 📖 Project Overview

**HabitMonitor** helps users build consistency and track daily habits with a clean, distraction-free green-and-white interface. Habit data is persisted locally on the device using **AsyncStorage**.

### Tech Stack
- **Frontend:** React Native with Expo (SDK 58)
- **Local Persistence:** `@react-native-async-storage/async-storage`
- **Backend:** Node.js + Express (independent API service)
- **Authentication:** JSON Web Tokens (JWT) *(configured for upcoming auth phase)*
- **Design:** Clean and minimal green-and-white theme (`#10B981` emerald green, `#FFFFFF` crisp white background)

---

## 📁 Project Structure

```text
mobile-project/
├── client/                     # React Native Expo Frontend
│   ├── assets/                 # App icons, splash, and static assets
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── AddHabitModal.js# Modal for creating new habits
│   │   │   ├── BottomNav.js    # Persistent bottom navigation bar
│   │   │   ├── DailyProgress.js# Daily progress bar & percentage card
│   │   │   ├── EmptyState.js   # Empty state card when no habits exist
│   │   │   ├── HabitItem.js    # Individual habit item with custom checkbox & delete
│   │   │   ├── Header.js       # Welcome header and user greeting
│   │   │   ├── PlaceholderTab.js# Placeholder screen for upcoming tabs
│   │   │   └── WeeklyProgress.js# Dynamic weekly completion bar chart & streak
│   │   ├── constants/          # Theme colors and styles (green/white palette)
│   │   │   └── theme.js
│   │   ├── navigation/         # Navigation stacks and tabs
│   │   ├── screens/            # Application screens
│   │   │   ├── DashboardScreen.js # Main dashboard view with habit state
│   │   │   └── HistoryScreen.js   # Habit history log & date navigator
│   │   ├── services/           # API integration and HTTP clients
│   │   └── utils/              # Helper functions and storage utilities
│   │       ├── dateUtils.js    # Date formatting, Monday–Sunday calculation, streaks
│   │       └── habitStorage.js # AsyncStorage utility for loading & saving habits
│   ├── App.js                  # Frontend entry point
│   ├── app.json                # Expo configuration (app name, splash, icons)
│   ├── package.json            # Client dependencies and scripts
│   ├── .env.example            # Client environment variables template
│   └── .gitignore              # Client Git ignore rules
│
├── server/                     # Node.js + Express Backend
│   ├── src/
│   │   ├── controllers/        # Request handlers
│   │   ├── middleware/         # Custom middlewares (auth, validation)
│   │   ├── routes/             # Express API routes
│   │   │   └── testRoutes.js   # Health check & test endpoints
│   │   └── app.js              # Express app setup and middleware
│   ├── index.js                # Server entry point (starts HTTP server on PORT)
│   ├── package.json            # Server dependencies and scripts
│   ├── .env.example            # Server environment variables template
│   └── .gitignore              # Server Git ignore rules
│
├── .gitignore                  # Root Git ignore rules
├── package.json                # Root convenience scripts
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- **Expo Go** mobile app (iOS/Android) or an iOS Simulator / Android Emulator

---

### 1. Backend Setup

1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```

2. Dependencies are already installed. If you ever need to reinstall:
   ```bash
   npm install
   ```

3. Configure environment variables (optional):
   ```bash
   cp .env.example .env
   ```

4. Start the backend development server:
   ```bash
   npm run dev
   ```
   Or standard start:
   ```bash
   npm start
   ```

5. Verify the backend:
   - Server runs on: `http://localhost:5000`
   - Test route: `http://localhost:5000/api/test`
   - Health check: `http://localhost:5000/api/health`

---

### 2. Frontend Setup (React Native Expo)

1. Open a new terminal tab and navigate to the `client` directory:
   ```bash
   cd client
   ```

2. Dependencies are already installed. If you ever need to reinstall:
   ```bash
   npm install
   ```

3. Configure client environment variables (optional):
   ```bash
   cp .env.example .env
   ```

4. Start the Expo development server:
   ```bash
   npm start
   ```

5. Run on your target platform:
   - **iOS Simulator:** Press `i` in the Expo terminal or run `npm run ios`
   - **Android Emulator:** Press `a` in the Expo terminal or run `npm run android`
   - **Physical Device:** Scan the QR code using the **Expo Go** app (iOS Camera or Android Expo Go app)

---

## 🧪 Initial Test Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API status and root greeting |
| `GET` | `/api/health` | Health check route returning timestamp and status |
| `GET` | `/api/test` | Verification route confirming server availability |

---

## 🎨 Theme & Styling

HabitMonitor uses a clean green-and-white palette located in `client/src/constants/theme.js`:
- **Primary Green:** `#10B981` (Emerald)
- **Primary Dark:** `#047857`
- **Primary Light / Badge:** `#D1FAE5`
- **Background:** `#F9FAFB`
- **Card Background:** `#FFFFFF`
- **Text:** `#111827` (Charcoal)
- **Text Secondary:** `#6B7280` (Muted Grey)

---

## 📌 Next Steps

1. Test frontend on Expo simulator / Expo Go.
2. Implement habit creation & deletion modal.
3. Add Progress & Profile tab functionality.
4. Implement JWT authentication when user account sync is required.
