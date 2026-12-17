# Progress Tracker 📈

**A personal productivity and daily reflection app for managing tasks, building consistency, tracking activity, and recording your journey — with a web experience and an Android wrapper.**

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Supabase-Auth%20%26%20Database-3FCF8E?logo=supabase&logoColor=white" alt="Supabase"/>
  <img src="https://img.shields.io/badge/Capacitor-Android-119EFF?logo=capacitor&logoColor=white" alt="Capacitor"/>
  <img src="https://img.shields.io/badge/Charts-Recharts-8884D8" alt="Recharts"/>
  <img src="https://img.shields.io/badge/Status-Personal%20Project-blue" alt="Project status"/>
</p>

<p align="center">
  <img src="docs/images/progress-dashboard.svg" alt="Custom Progress Tracker daily dashboard mockup" width="100%"/>
</p>

## Overview

**Progress Tracker** is a personal task-management and reflection application designed to help users turn everyday goals into consistent habits. Users can sign in, create separate profiles, plan daily tasks, track completion, review activity over time, keep notes, and write daily stories with mood and media.

The interface is built with React and Vite. Supabase provides authentication and persistent data storage, while Capacitor wraps the web application for Android.

## Features

### 1. Daily task management

<img src="docs/images/progress-dashboard.svg" alt="Custom Progress Tracker task management screen mockup" width="100%"/>

- Add tasks for the current day.
- Set task priority: low, medium, or high.
- Assign an optional category.
- Mark tasks as complete or pending.
- Edit task descriptions, priority, and category.
- Delete tasks when they are no longer needed.
- View a daily completion ring and task counts.

### 2. Multiple profiles

- Create profiles with a display name and optional bio.
- Choose from gradient avatar colors.
- Keep task history and notes associated with a selected profile.
- Switch between profiles from the profile selector.
- Delete profiles when they are no longer needed.

### 3. Activity history and heatmap

<img src="docs/images/activity-history.svg" alt="Custom Progress Tracker activity history and heatmap screen mockup" width="100%"/>

- Review activity across the past year.
- Explore a contribution-style heatmap based on completed tasks.
- Select a day to inspect its task list.
- Browse historical days and completion totals.
- Identify patterns in daily consistency.

### 4. Progress statistics

The Stats view summarizes task performance with:

- Total tasks logged.
- Completed tasks.
- Active days.
- Current completion streak.
- Completion rate.
- Good, average, and bad mood-day counts from story entries.

Notes are intentionally excluded from task performance calculations.

### 5. Notes

<img src="docs/images/story-journal.svg" alt="Custom Progress Tracker Story Mode journal screen mockup" width="100%"/>

- Create notes with a title and content.
- Edit existing notes.
- Delete notes with a confirmation step.
- Keep notes associated with the active profile.
- Search and organize personal thoughts in the Notes panel.

### 6. Story Mode and mood journal

- Write a daily reflection about what happened.
- Record a mood: good, average, or bad.
- Attach multiple photos to a story.
- Upload videos to the configured Supabase Storage bucket.
- Browse previous story entries.
- Use mood summaries in the Stats view.

**Media detail:** Photos are converted to data URLs in the browser and stored with the story record. Videos are uploaded to the Supabase Storage bucket named `story-media`; the resulting public URL is saved with the story. Configure the bucket and its access policies before using video uploads.

### 7. Daily Bhagavad Gita inspiration

<img src="docs/images/story-journal.svg" alt="Custom Progress Tracker reflection and inspiration interface mockup" width="100%"/>

- Display a randomly selected Bhagavad Gita verse on the Today view.
- Show chapter and verse information with the Sanskrit text and translation.
- Fetch verse data from the BhagavadGita.io API.
- Use a small built-in fallback collection if the API request fails.
- Log displayed quotes to the user's quote history in Supabase.

### 8. Theme support

- Switch between dark and light themes.
- Persist the selected theme in browser local storage.
- Apply the selected theme across the application.

## Technology stack

| Technology | Purpose |
|---|---|
| React 18 | Component-based user interface |
| Vite 5 | Development server and production build |
| JavaScript (ES modules) | Application logic |
| Supabase Auth | Account registration, login, and password reset |
| Supabase Database | Profiles, tasks, notes, stories, and quote history |
| Supabase Storage | Story video uploads |
| Recharts | Data visualization dependency |
| Lucide React | Interface icons |
| Capacitor 8 | Android application wrapper |
| CSS | Responsive layout, themes, and visual styling |
| BhagavadGita.io API | Daily verse content |

## Application architecture

The application is organized around a React frontend, a Supabase service layer, and a Capacitor Android shell.

```mermaid
flowchart TD
    U([USER]) --> APP[React Application]
    APP --> AUTH[Authentication]
    APP --> PROFILE[Profile Selector]
    PROFILE --> DASH[Progress Dashboard]

    DASH --> TASKS[Daily Tasks]
    DASH --> HISTORY[History and Heatmap]
    DASH --> STATS[Progress Statistics]
    DASH --> NOTES[Notes]
    DASH --> STORY[Story Mode]
    DASH --> GITA[Daily Gita Quote]

    AUTH --> SB[(Supabase)]
    TASKS --> SB
    PROFILE --> SB
    NOTES --> SB
    STORY --> SB
    STORY --> STORAGE[(Supabase Storage)]
    GITA --> API[BhagavadGita.io API]

    APP --> CAP[Capacitor]
    CAP --> ANDROID[Android App]
    ANDROID --> E([END])

    classDef main fill:#101214,stroke:#ff6040,color:#ffffff,stroke-width:2px
    classDef service fill:#171113,stroke:#e34d32,color:#f5f5f5,stroke-width:1.5px
    classDef terminal fill:#190d0a,stroke:#ff7548,color:#ffffff,stroke-width:2px
    class U,E terminal
    class APP,AUTH,PROFILE,DASH,TASKS,HISTORY,STATS,NOTES,STORY,GITA main
    class SB,STORAGE,API,CAP,ANDROID service
    linkStyle default stroke:#ff6040,stroke-width:1.7px
```

## Repository structure

```text
ProgressTracker/
├── android/                         # Capacitor Android project
├── docs/
│   └── images/
│       ├── progress-dashboard.svg   # Custom dashboard and task UI mockup
│       ├── activity-history.svg     # Custom activity heatmap UI mockup
│       └── story-journal.svg        # Custom Story Mode UI mockup
├── public/                          # Static assets and app icons
├── src/
│   ├── components/
│   │   ├── AuthScreen.jsx            # Login, registration, reset password
│   │   ├── Dashboard.jsx             # Main task and progress dashboard
│   │   ├── GitaQuote.jsx             # Daily Bhagavad Gita quote
│   │   ├── NotesPanel.jsx            # Notes management
│   │   ├── ProfileSelector.jsx       # Profile creation and selection
│   │   ├── StoryMode.jsx             # Daily stories, mood and media
│   │   ├── TaskHeatmap.jsx           # Activity heatmap
│   │   ├── TaskItem.jsx              # Task editing and completion
│   │   └── ThemeToggle.jsx            # Dark/light theme control
│   ├── lib/
│   │   ├── db.js                     # Supabase database operations
│   │   ├── gita.js                   # Bhagavad Gita API integration
│   │   └── supabase.js               # Supabase client
│   ├── utils/
│   │   └── storage.js                # Date, statistics and local helpers
│   ├── App.jsx                       # Authentication and app routing
│   ├── index.css                     # Theme variables and global styles
│   └── main.jsx                      # React entry point
├── .env.example                      # Environment variable template
├── capacitor.config.json             # Capacitor configuration
├── index.html
├── package.json
└── package-lock.json
```

## Getting started

### Prerequisites

- Node.js (LTS recommended) and npm.
- A Supabase project.
- Git.
- Android Studio and Android SDK only if you plan to build the Android app.

### 1. Clone the repository

```bash
git clone https://github.com/SRUJANX1326/ProgressTracker.git
cd ProgressTracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

Create a project in [Supabase](https://supabase.com/) and copy the project URL and anon/public key.

Create a local `.env` file in the project root using `.env.example`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Restart the Vite development server after changing environment variables.

**Database setup:** The application code expects Supabase tables named `profiles`, `tasks`, `notes`, `stories`, and `quote_log`, with columns used by the queries in `src/lib/db.js`. The repository does not currently include a database migration or SQL schema file. Configure these tables and appropriate Row Level Security (RLS) policies in your Supabase project before using the app. Ensure policies restrict each signed-in user to their own data, including profile-linked records.

**Storage setup:** Create a Supabase Storage bucket named `story-media` and configure upload/read policies appropriate to your privacy requirements. The current application obtains public URLs for uploaded videos, so use a public bucket only if that exposure is intended; otherwise update the implementation to use signed URLs and private access.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### 5. Build for production

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Android application

The repository includes a Capacitor Android project configured with:

- App name: `PROGRESS TRACKER`
- Application ID: `com.progresstracker.app`
- Web build directory: `dist`

After configuring the web app and environment variables, build the frontend and sync it to Android:

```bash
npm run build
npx cap sync android
npx cap open android
```

Use Android Studio to build, run, and package the Android application. For subsequent frontend changes, rebuild and sync again so the Android project receives the latest web assets.

## Data model overview

The Supabase client layer in `src/lib/db.js` uses these data groups:

| Table / resource | Purpose |
|---|---|
| `profiles` | User-owned profiles and display details |
| `tasks` | Dated tasks, completion state, priority, and category |
| `notes` | Profile-specific notes |
| `stories` | Daily journal entries, mood, photo data URLs, and video URLs |
| `quote_log` | Bhagavad Gita verses displayed to a user |
| `story-media` Storage bucket | Uploaded story videos |

Refer to the actual Supabase queries in `src/lib/db.js` when defining columns and constraints. Add foreign keys and RLS policies that match the profile ownership model.

## Security and privacy considerations

- Never commit your Supabase service-role key. The browser app should use only the Supabase anon/public key with correctly configured RLS.
- Values prefixed with `VITE_` are bundled into client-side code; do not put private secrets in them.
- Review the access policy for the `story-media` bucket. Public video URLs can be accessed by anyone who obtains the URL.
- Photo data URLs stored in database rows can increase database size; consider moving photos to object storage for larger collections.
- Review the BhagavadGita.io API credential/configuration in `src/lib/gita.js`. If it is a private credential, do not ship it in client-side code; proxy the request through a trusted backend.
- Configure account and data deletion behavior in accordance with your privacy requirements.

## Future improvements

- Add a versioned SQL migration/schema and documented RLS policies.
- Replace the illustrative UI mockups with screenshots captured from the running application when available.
- Add automated tests for task calculations, streaks, and data operations.
- Add export and backup options for tasks, notes, and journal entries.
- Move story photos to Supabase Storage and use controlled access for private media.
- Add offline-first support and sync conflict handling.
- Add deployment instructions for a static hosting provider.
- Improve accessibility and responsive testing across screen sizes.

## Author

**Srujan** — [GitHub @SRUJANX1326](https://github.com/SRUJANX1326)

If you find the project useful, consider starring the repository or opening an issue with suggestions.

---

<p align="center">
  <i>Make progress visible. Build consistency one day at a time. 🌱</i>
</p>
