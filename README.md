🚀 WebII - Professional Landing Page & Survey Builder
WebII is a powerful, cross-platform mobile application built with React Native and Expo. It allows users to create stunning, high-converting landing pages and interactive surveys in minutes, directly from their phone.

✨ Features
🏗️ Dynamic Editor
Drag & Drop interface for reordering blocks easily.

Rich Media support: Upload images and videos directly to Cloudinary.

Full Customization: Control colors, fonts, borders, and alignment for every block.

📊 Advanced Analytics & Insights
Real-time Tracking: Monitor page views and survey responses as they happen using Firebase Snapshots.

Conversion Optimization: Automatically calculate conversion rates to measure page performance.

Data Visualization: High-quality Donut Charts and Progress Bars to visualize survey results visually.tsx, DonutChart.tsx].

Response Management: View detailed logs of every individual submission with localized timestamps.tsx].

Instant Notifications: Get notified via local notifications the moment a new survey response is received.

📄 Page Types
Landing Pages: Beautiful static pages for marketing and personal branding.

Interactive Surveys: Build forms with multiple-choice questions, ratings, and free text.

🛠️ Tech Stack & Architecture
Core Technologies
Frontend: React Native & Expo (TypeScript).

Backend: Firebase (Auth, Firestore, Hosting).

Media: Cloudinary API for cloud storage.

🏛️ MVVM Architecture
We follow the Model-View-ViewModel pattern to keep the code clean and scalable:

Model: Pure data structures and logic (e.g., BlockStyles.ts, Media.ts).

View: UI components that display data (e.g., TitleBlock.tsx, ContentBlock.tsx).

ViewModel: The "brain" that connects data to the UI (e.g., analyticsViewModel.ts).

🎨 Block System
📝 Title & Content: Structured text with advanced styling.

📸 Media: Zoomable images with custom shapes (Circle, Rounded, Cover).

🔗 Links: Smart buttons that detect WhatsApp, Instagram, or Bit links.

📍 Location: Interactive maps with one-click navigation to Waze.

❓ Questions: Fully functional survey inputs for data collection.
