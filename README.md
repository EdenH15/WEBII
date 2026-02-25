# 🚀 WebII-Professional Landing Page & Survey Builder (Expo / React Native)

WebII is a cross-platform mobile app built with **React Native + Expo (TypeScript)** that lets creators build **beautiful landing pages** and **interactive surveys** in minutes-directly from their phone.  
Publish, share via link/QR, track analytics, and view responses in real time.

---

## ✨ Key Features

### 🏗️ Dynamic Block Editor
- **Block-based builder** for fast creation and easy layout control  
- Drag & drop style **reordering** (and quick edits per block)
- **Rich styling** per block: colors, typography, alignment, borders, spacing
- **Rich Media**: images & videos with custom shapes (circle / rounded / cover)

### 📊 Advanced Analytics & Insights
- **Real-time tracking** for page views and survey submissions (Firestore snapshots)
- **Conversion rate** calculation (views → responses)
- Visual dashboards:
  - Donut / Pie charts
  - Progress bars for survey distribution
- **Response management**: detailed submission logs with localized timestamps
- **Instant notifications** on new survey responses (local notifications)

### 📄 Page Types
- **Landing Pages** — clean, high-converting pages for events, marketing, and branding
- **Surveys** — multiple-choice, multi-choice, ratings, free-text, yes/no questions

---

## 🧱 Block System (Examples)
- 📝 **Title / Content** — structured text with advanced styles
- 📸 **Media** -zoomable images & video support with shapes
- 🔗 **Links** -smart buttons (WhatsApp / Instagram / web links detection)
- 📍 **Location** -maps + one-tap navigation (e.g., Waze)
- ❓ **Questions** -survey inputs with validation (required fields)

---

## 🛠️ Tech Stack

- **Frontend:** React Native + Expo (TypeScript)
- **Routing:** Expo Router (file-based routing)
- **Backend:** Firebase (Auth, Firestore, Storage/Hosting if used)
- **Analytics:** Firestore snapshots + computed insights
- **Notifications:** Expo Notifications (local notifications)
- **Media Storage:** Cloudinary (or alternative storage provider, if configured)

---

## 🏛️ Architecture — MVVM

WebII follows **MVVM (Model–View–ViewModel)** to keep the codebase modular, testable, and scalable:

- **Model** -pure data structures and domain logic  
  (e.g., block types, styles, constants)
- **View** -UI components only  
  (e.g., `TitleBlock.tsx`, `ContentBlock.tsx`, `MediaBlock.tsx`)
- **ViewModel** -state + actions + business logic, UI-free  
  (e.g., `analyticsViewModel.ts`, `useBaseEditorViewModel.ts`)

This separation keeps UI clean and makes editor/analytics logic reusable.

---

## ▶️ Build & Run Instructions

Use the commands below to install dependencies and run WebII locally.

### 1) Install dependencies
```bash
npm install
```

### 2) Run the app (Development)
```bash
npx expo start
```

### 3) Open on a specific platform (optional)
```bash
npx expo start --android
npx expo start --ios
npx expo start --web
```


---
## 👩‍💻 Author
Developed by **Eden Hassin**, **Yuval Betzer**, **Maayan Turgeman**.  
Passionate about building tools that bridge the gap between design and technology. 🌈✨

