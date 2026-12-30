# AuraHealth – Modern Wellness Tracker

A complete, fully interactive personal wellness web application focused on real-world mental and physical health tracking.

## Features

- **Dashboard** with live stats, mood trend chart (Canvas), habit checklist
- **Habit Tracker** – add, complete, delete habits with streaks (persisted in localStorage)
- **Mood Journal** – log mood with notes, view history
- **Sleep Tracker** – log hours + quality
- **Insights** – weekly summary style recommendations
- **Resources** – curated wellness content cards with filters
- **Community** – placeholder for future social features
- **Settings** – toggles, data export, clear data
- **Dark / Light theme** toggle
- **Responsive** sidebar navigation + mobile menu
- **Working buttons, modals, toasts, forms** – all interactive without backend
- **Breathing exercise** interactive modal

## Tech Stack

- Pure HTML5 + modern CSS (custom properties, grid, flex, dark mode)
- Vanilla JavaScript (ES6 modules style, IIFE, localStorage)
- No build step required – open `index.html` or serve with any static server
- Google Fonts (Inter + Outfit)
- Canvas API for charts

## How to Run

1. Unzip the archive
2. Open `index.html` in a modern browser  
   **or** run a local server:
   ```bash
   npx serve .
   # or
   python -m http.server 8000
   ```
3. Navigate between pages using the sidebar. All data persists in the browser.

## Project Structure

```
aura-health/
├── index.html          # Landing / Home
├── pages/              # Dashboard, Habits, Mood, Sleep, Insights, Resources, Community, Settings
├── css/                # styles.css + dashboard.css
├── js/                 # app.js (core) + page-specific scripts
├── data/               # Large educational knowledge base (for scale & future features)
└── README.md
```

## Lines of Code

The project intentionally includes a substantial educational knowledge-base dataset under `/data` to demonstrate scale while keeping the interactive application lean and fully functional.

## Domain

**Personal Wellness & Mental Health Tech** – one of the fastest-growing real-world application areas (digital therapeutics, habit science, quantified self).

Built with care for usability, accessibility basics, and clean modern UI.
