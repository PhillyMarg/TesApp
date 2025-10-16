# SideBet App - Local Setup & Deployment Guide

## Step 1: Download Project to Your Computer

1. Download all project files to your local machine
2. Create a folder called `sidebet-app` on your computer
3. Extract all files into this folder

## Step 2: Install Dependencies

Open Terminal (Mac) or Command Prompt (Windows) in the project folder:

```bash
npm install
```

## Step 3: Create Environment File

Create a file named `.env` in the root folder with:

```
VITE_SUPABASE_URL=https://tlelobdkvuxwwswawrjf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRsZWxvYmRrdnV4d3dzd2F3cmpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MzYwMDAsImV4cCI6MjA3NjExMjAwMH0.a9ehHwbi77v7vL0XcEPbug6rLgMAx8XXXFzIf-4ZmxI
```

## Step 4: Test Locally

```bash
npm run dev
```

Visit http://localhost:5173 - your app should work!

## Step 5: Push to GitHub

### 5a. Create New Repository on GitHub
1. Go to https://github.com/new
2. Name it `sidebet-app`
3. Keep it public or private (your choice)
4. DO NOT initialize with README
5. Click "Create repository"

### 5b. Push Your Code

In your terminal (in the project folder):

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/sidebet-app.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Step 6: Deploy to Vercel

1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "Add New" → "Project"
4. Import your `sidebet-app` repository
5. **IMPORTANT:** Before clicking Deploy, add Environment Variables:
   - Click "Environment Variables"
   - Add: `VITE_SUPABASE_URL` = `https://tlelobdkvuxwwswawrjf.supabase.co`
   - Add: `VITE_SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRsZWxvYmRrdnV4d3dzd2F3cmpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MzYwMDAsImV4cCI6MjA3NjExMjAwMH0.a9ehHwbi77v7vL0XcEPbug6rLgMAx8XXXFzIf-4ZmxI`
6. Click "Deploy"

Done! Your app will be live at the Vercel URL.

## Troubleshooting

- If `npm install` fails, make sure you have Node.js installed (https://nodejs.org)
- If Git commands fail, make sure Git is installed (https://git-scm.com)
- If deployment fails, check that environment variables are set correctly in Vercel
