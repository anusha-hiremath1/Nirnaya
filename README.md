# NirnayaAI — Turn Data Into Decisions

NirnayaAI is a full-stack e-commerce decision-support platform built for Indian online sellers operating across **Amazon, Flipkart, Meesho, and Direct/WhatsApp**. It combines live **MongoDB Atlas** aggregation analytics, statistical time-series **Sales & Demand Forecasting**, empirical **COD/RTO Risk Scoring**, atomic **Order & Inventory Management**, interactive **What-If Margin Simulation**, and a server-side **Gemini AI Decision Copilot** grounded in real store metrics.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide Icons, Axios
- **Backend**: Node.js (20+), Express.js, Mongoose (MongoDB Atlas)
- **Authentication**: JWT (`jsonwebtoken`), `bcryptjs` password hashing, `HttpOnly` cookie + in-memory Bearer token, per-user data isolation
- **Statistical AI & Forecasting**: Holt Double Exponential Smoothing, Ordinary Least Squares (OLS) linear regression, 7-day Weighted Moving Average (WMA), Day-of-Week seasonality, chronological train/test validation (`MAE`, `RMSE`, `MAPE`), and empirical return/RTO scoring
- **Generative AI**: Server-side `@google/genai` Interactions API (`ai.interactions.create`) grounded in live MongoDB store snapshots, with automatic database-grounded fallback if quota is exceeded or Gemini is unavailable

---

## Project Structure

```text
.
├── backend/
│   ├── config/db.js                  # MongoDB Atlas connection & reconnect manager
│   ├── controllers/                  # Auth, Product, Order, Dashboard, Prediction, Copilot, Action, Upload
│   ├── middleware/                   # JWT auth, DB health guard, CSRF origin check, error handler
│   ├── models/                       # Mongoose schemas (User, Product, Order, ActionItem)
│   ├── routes/                       # REST API route definitions
│   ├── tests/verifyApi.js            # Automated verification & live MongoDB integration suite
│   ├── utils/                        # Forecasting engine, analytics pipelines, seed script, Gemini client
│   ├── app.js                        # Express API app & CORS configuration
│   ├── server.js                     # Standalone backend server (Render / port 5000)
│   ├── package.json
│   └── .env.example
├── src/
│   ├── components/                   # AuthModal, LogoutModal, Sidebar, TopHeader, ToastContainer, WelcomeModal
│   ├── context/AppContext.tsx        # Centralized API-backed application state
│   ├── pages/                        # 16 analytics, orders, stock, forecasting, simulation & copilot views
│   ├── services/api.ts               # Environment-aware Axios API layer (preview, local, Vercel+Render)
│   ├── translations/index.ts         # English, Hindi, and Kannada translations
│   └── types/index.ts                # Shared TypeScript interfaces
├── server.ts                         # Unified dev/prod full-stack server (port 3000)
├── vercel.json                       # Vercel frontend SPA & build configuration
├── render.yaml                       # Render backend web service Blueprint
├── .env.example
├── .gitignore
└── package.json
```

---

## Environment Variables

Never commit `.env` files or secrets to Git. Use `.env` locally and host environment dashboards in production.

### Root `.env` (Unified Local Server / Frontend Build)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `MONGODB_URI` | Yes | MongoDB Atlas `mongodb+srv://...` connection string |
| `JWT_SECRET` | Yes (prod) | Strong random secret (min 32+ chars) for signing JWTs |
| `GEMINI_API_KEY` | Optional | Google Gemini API key (fallback insights work even if quota/key is unavailable) |
| `PORT` | Optional | Server port (`3000` for unified server) |
| `APP_URL` | Optional | Deployed frontend URL |
| `CORS_ORIGINS` | Prod (split) | Comma-separated allowed frontend origins |
| `VITE_API_BASE_URL` | Prod (split) | Leave empty `""` for unified port `3000`; set to Render backend URL (`https://<service>.onrender.com`) on Vercel |

---

## Running Locally

### 1. Install Dependencies
```bash
npm install
# Optional if running standalone backend from ./backend:
cd backend && npm install && cd ..
```

### 2. Configure `.env`
Copy `.env.example` to `.env` and fill in `MONGODB_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`.

### 3. Seed Demonstration Store Data (Optional)
```bash
npm run seed
```
Creates/verifies the demo seller (`angelkumawat2810@gmail.com` / `Nirnaya2026!`) with 10 SKUs and 60 days of multi-channel orders.

### 4A. Run Unified Full-Stack Server (Port `3000`)
```bash
npm run dev
```
Open `http://localhost:3000`. Express serves both `/api/*` and the Vite React frontend on port `3000` (keep `VITE_API_BASE_URL=""`).

### 4B. Run Frontend & Backend Separately (Two Terminals)
Terminal 1 — Backend (`http://localhost:5000`):
```bash
cd backend
npm run dev
```
Terminal 2 — Frontend (`http://localhost:5173`, with `VITE_API_BASE_URL=http://localhost:5000` in root `.env`):
```bash
npx vite --port 5173
```

---

## Production Deployment (GitHub + MongoDB Atlas + Render + Vercel)

### 1. MongoDB Atlas
1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user with Read/Write access.
3. Under **Network Access**, allow `0.0.0.0/0` (required for Render dynamic egress IPs).
4. Copy your `mongodb+srv://...` connection string.

### 2. Push to GitHub
```bash
git init
git add .
git status   # Confirm .env is NOT listed
git commit -m "Production-ready NirnayaAI full-stack app"
git branch -M main
git remote add origin https://github.com/<your-username>/nirnaya-ai.git
git push -u origin main
```

### 3. Deploy Backend on Render
1. In Render, click **New +** → **Blueprint** (auto-detects `render.yaml`) or **Web Service** targeting `rootDir: backend`.
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
2. Add Environment Variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-connection-string>`
   - `GEMINI_API_KEY=<your-gemini-api-key>`
   - `JWT_SECRET=<auto-generated or 64-char random secret>`
   - `CORS_ORIGINS=https://<your-vercel-app>.vercel.app`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
3. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `"dbConnected": true`.

### 4. Deploy Frontend on Vercel
1. Import your GitHub repository in Vercel (`vercel.json` automatically sets Vite build, `dist/` output, and SPA rewrites).
2. Set the Vercel Environment Variable:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`
3. Deploy and visit your Vercel URL. Update `CORS_ORIGINS` / `FRONTEND_URL` on Render if your final Vercel domain differs.

---

## Key API Endpoints

| Group | Endpoints | Notes |
| :--- | :--- | :--- |
| Health | `GET /api/health` | Returns `dbConnected`, `dbConfigured`, `dbError`, `geminiConfigured` |
| Auth | `POST /api/auth/register`, `login`, `demo-login`, `logout`, `GET /api/auth/me`, `PUT /api/auth/profile` | JWT + HttpOnly cookie + user isolation |
| Products | `GET / POST /api/products`, `GET / PUT / DELETE /api/products/:id` | Enriched revenue, profit, velocity & lifecycle |
| Orders | `GET / POST /api/orders`, `GET / PUT / DELETE /api/orders/:id` | Atomic stock adjustments & rollback safety |
| Dashboard | `GET /api/dashboard?dateRange=30d&channel=all` | MongoDB aggregation KPIs & charts |
| Predictions | `GET /api/predictions/sales`, `demand`, `returns`, `products`, `recommendations` | Statistical time-series & empirical RTO scoring |
| Copilot | `POST /api/copilot/ask` | Gemini Interactions API + DB fallback |
| Data & Actions | `POST /api/upload/csv`, `POST /api/upload/seed-demo`, `GET / PATCH /api/actions` | CSV import & persisted Action Center |

---

## Verification & Build Commands

```bash
# Type-check frontend
npm run lint

# Build production frontend bundle
npm run build

# Run backend unit tests (and optional live MongoDB integration tests)
node backend/tests/verifyApi.js
TEST_API_BASE_URL=http://127.0.0.1:3000 node backend/tests/verifyApi.js
```
