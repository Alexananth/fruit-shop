# Fruit Shop Manager — Setup Guide

## Run Locally (Your Computer)

### Step 1: Install Node.js
Download from https://nodejs.org (choose LTS version)

### Step 2: Install PostgreSQL locally (optional for local use)
Download from https://www.postgresql.org/download/
- OR use the free cloud database (Step 3) — no local install needed

### Step 3: Get Free PostgreSQL Database (Neon.tech — recommended)
1. Go to https://neon.tech → Sign up free
2. Create a new project → name it "fruitshop"
3. Copy the **Connection String** (looks like: postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require)
4. Open `backend/.env` and replace DATABASE_URL with your Neon connection string

### Step 4: Install dependencies
Open terminal/command prompt in the "Fruit Shop" folder:
```
cd backend && npm install
cd ../frontend && npm install
```

### Step 5: Run the app
Open TWO terminal windows:

**Terminal 1 (Backend):**
```
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```
cd frontend
npm run dev
```

Open http://localhost:5173 in your browser

---

## Deploy Free Online (Access from ANY PC)

### Step 1: Push to GitHub
1. Create free account at https://github.com
2. Create new repository named "fruit-shop"
3. Push your code:
```
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/fruit-shop.git
git push -u origin main
```

### Step 2: Set up free PostgreSQL on Neon.tech
(Same as Step 3 above — get the connection string)

### Step 3: Deploy on Render.com (FREE)
1. Go to https://render.com → Sign up free
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Fill in:
   - **Build Command:** `cd frontend && npm install && npm run build && cd ../backend && npm install`
   - **Start Command:** `cd backend && node server.js`
5. Add Environment Variable:
   - Key: `DATABASE_URL`
   - Value: (paste your Neon connection string)
6. Click "Create Web Service"
7. Wait ~3 minutes for deployment

Your app will be live at: **https://fruit-shop-xxxx.onrender.com**
Access it from ANY PC, tablet, or phone!

---

## Currency
The app uses ₹ (Indian Rupee) by default.
To change currency, search for `₹` in frontend/src/pages/ and replace with your currency symbol.
