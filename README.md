# RAQEB – AI Safety & Workforce Monitoring Platform

Hackathon demo: frontend-only safety and health monitoring experience. No backend, no APIs, no authentication.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Videos

Place your three camera videos in the `public` folder as:

- `public/VIDEO1.mp4` → CAM-001 (Main Entrance)
- `public/VIDEO2.mp4` → CAM-002 (Work Area A)
- `public/VIDEO3.mp4` → CAM-003 (Work Area B)

They are already copied from the project root if you had `VIDEO1.mp4`, `VIDEO2.mp4`, `VIDEO3.mp4` there.

## Pages

1. **Dashboard** – System status, active alerts, violations today, cameras, workers.
2. **Live Cameras** – Three camera feeds with overlays and live alerts feed.
3. **Alerts & Incidents** – List and detail view; Acknowledge / Resolve.
4. **Workforce Health** – Worker vitals (heart rate, temperature, blood pressure) with status.
5. **Cameras** – Camera list and operational status.

Alerts are generated automatically every 10–30 seconds. Workforce vitals update every few seconds; elevated vitals can trigger Heat Stress Risk alerts in the main alerts system.

## Deploy to Vercel

1. **Push your code to GitHub** (if you haven’t already).

2. **Import on Vercel**
   - Go to [vercel.com](https://vercel.com) and sign in (or create an account).
   - Click **Add New…** → **Project**.
   - Import your GitHub repository (e.g. `RAQEB`).
   - Leave the default settings (Framework: Next.js, Build Command: `next build`, Output: Next.js).
   - Click **Deploy**.

3. **Or use the Vercel CLI**
   ```bash
   npm i -g vercel
   cd RAQEB
   vercel
   ```
   Follow the prompts (login if needed, link or create a project). Use `vercel --prod` to deploy to production.

After deployment, your app will be available at a URL like `https://raqeb-xxx.vercel.app`. Video files in `public/` are included in the deployment.
