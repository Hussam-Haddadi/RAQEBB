# What to Upload for Deployment

When you deploy yourself (e.g. upload to Vercel or another host), **upload these files and folders** so the structure looks like this:

## Include (upload these)

```
RAQEB/
├── app/
│   ├── alerts/
│   │   └── page.tsx
│   ├── cameras/
│   │   └── page.tsx
│   ├── cameras-info/
│   │   └── page.tsx
│   ├── workforce/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── CameraFeed.tsx
│   ├── LiveAlertsFeed.tsx
│   ├── LiveTime.tsx
│   └── Sidebar.tsx
├── lib/
│   ├── alert-engine.ts
│   ├── alerts-context.tsx
│   ├── types.ts
│   ├── vitals-engine.ts
│   └── workforce-context.tsx
├── public/
│   ├── VIDEO1.mp4
│   ├── VIDEO2.mp4
│   └── VIDEO3.mp4
├── next-env.d.ts
├── next.config.js
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

**Summary – include:**
- **app/** (all of it)
- **components/** (all of it)
- **lib/** (all of it)
- **public/** (all of it, including VIDEO1.mp4, VIDEO2.mp4, VIDEO3.mp4)
- **package.json**
- **package-lock.json**
- **tsconfig.json**
- **next.config.js**
- **next-env.d.ts**
- **README.md** (optional)

## Do NOT upload

- **node_modules/** – the host will run `npm install`
- **.next/** – the host will run `npm run build`
- **VIDEO1.mp4, VIDEO2.mp4, VIDEO3.mp4** in the project root (only the copies inside **public/** are needed)
- **.git/** – only if you’re uploading a zip (not needed for build)
- **.env** or **.env.local** – you don’t have any; if you add them later, don’t upload secrets

## How to make a zip (Windows)

1. Open the `RAQEB` folder.
2. Select all the **included** items above (don’t select `node_modules` or `.next`).
3. Right‑click → **Send to** → **Compressed (zipped) folder**.
4. Upload that zip to your deployment website (e.g. Vercel “Import” or upload).

## On Vercel specifically

Vercel usually wants a **Git repository** (e.g. from GitHub), not a zip. So:

1. Put the same files (the “Include” list) in a Git repo and push to GitHub.
2. In Vercel: **Add New…** → **Project** → **Import** your GitHub repo.
3. Vercel will run `npm install` and `npm run build` for you.

If your host allows **uploading a zip**, use the zip you made from the “Include” list above.
