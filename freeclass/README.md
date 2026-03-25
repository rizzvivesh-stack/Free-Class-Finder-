# FreeClass · SRM IST Trichy

A crowdsourced free classroom finder for SRM IST Tiruchirappalli — BookMyShow style.

## 🚀 Deploy to Vercel

### Option A — GitHub + Vercel (Recommended)
1. Push this entire folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Vercel auto-detects Vite. Settings should be:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. Click Deploy ✅

### Option B — Vercel CLI
```bash
npm install -g vercel
cd freeclass
npm install
vercel
```

## 🛠 Local Development
```bash
npm install
npm run dev
```

## 📁 Project Structure
```
freeclass/
├── index.html          ← Vite entry point (REQUIRED)
├── vite.config.js
├── vercel.json         ← SPA routing fix
├── package.json
└── src/
    ├── main.jsx        ← React root
    ├── index.css
    └── App.jsx         ← Main app
```

## ✨ Features
- Browse free rooms (public, no login)
- Report free rooms (login required)
- Admin dashboard to approve/reject reports
- Live countdown timers (auto-expire after 1 hour)
- Campus map view with block availability
- Upvote/confirm rooms
