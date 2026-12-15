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
│   ├── services/api.ts               # Environment-aware Axios API layer (preview, local, Render)
│   ├── translations/index.ts         # English, Hindi, and Kannada translations
│   └── types/index.ts                # Shared TypeScript interfaces
├── server.ts                         # Unified dev/prod full-stack server (port 3000)
├── render.yaml                       # Render 2-service Blueprint (nirnaya-ai-api + nirnaya-ai-frontend)
├── .env.example
├── .gitignore
└── package.json
```

---

## Environment Variables

Never commit `.env` files or secrets to Git. Use `.env` locally and Render environment variables in production.

### Root `.env` (Unified Local Server / Frontend Build)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `MONGODB_URI` | Yes | MongoDB Atlas `mongodb+srv://...` connection string |
| `JWT_SECRET` | Yes (prod) | Strong random secret (auto-generated in `render.yaml`) |
| `GEMINI_API_KEY` | Optional | Google Gemini API key (database fallback answers work if unavailable) |
| `PORT` | Optional | Server port (`3000` for unified server) |
| `APP_URL` | Optional | Hosted frontend URL |
| `CORS_ORIGINS` | Prod (split) | Comma-separated allowed frontend origins (e.g. Render Static Site URL) |
| `FRONTEND_URL` | Prod (split) | Primary deployed frontend URL |
| `VITE_API_BASE_URL` | Prod (split) | Leave empty `""` for unified port `3000`; auto-wired to `nirnaya-ai-api` on Render |

---

## Running Locally

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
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

## Production Deployment (GitHub + MongoDB Atlas + Render)

NirnayaAI deploys completely on **Render** using the two-service Blueprint in `render.yaml`:
1. **`nirnaya-ai-api`** (`type: web`, `runtime: node`, `rootDir: backend`, `buildCommand: npm install`, `startCommand: npm start`, `healthCheckPath: /api/health`)
2. **`nirnaya-ai-frontend`** (`type: web`, `runtime: static`, `buildCommand: npm install --legacy-peer-deps && npm run build`, `staticPublishPath: dist`, SPA rewrite `/* -> /index.html`)

### Step 1: MongoDB Atlas
1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a user with Read/Write permissions.
3. Under **Network Access**, allow `0.0.0.0/0` (required for Render outbound IPs).
4. Copy your `mongodb+srv://...` connection string.

### Step 2: Push to GitHub
```bash
git init
git add .
git status   # Confirm .env is NOT listed
git commit -m "Configure Render two-service deployment for NirnayaAI"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Step 3: Deploy Blueprint on Render
1. Log in to [Render](https://dashboard.render.com) → **New +** → **Blueprint**.
2. Connect your GitHub repository (`main` branch). Render automatically detects `render.yaml` and creates both `nirnaya-ai-api` and `nirnaya-ai-frontend` from the same repository.
3. Enter the prompted environment variables for **`nirnaya-ai-api`**:
   - `MONGODB_URI`: your MongoDB Atlas `mongodb+srv://...` string
   - `GEMINI_API_KEY`: your Google Gemini API key
   - `CORS_ORIGINS`: your Render frontend URL (e.g. `https://nirnaya-ai-frontend.onrender.com`)
   - `FRONTEND_URL`: your Render frontend URL (e.g. `https://nirnaya-ai-frontend.onrender.com`)
   *(Note: `NODE_ENV=production`, `PORT=10000`, and `JWT_SECRET` are auto-configured by `render.yaml`, and `VITE_API_BASE_URL` on `nirnaya-ai-frontend` is auto-wired from `nirnaya-ai-api`.)*
4. Click **Apply / Deploy** and verify `https://<your-api>.onrender.com/api/health` returns `"dbConnected": true`.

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
