# Guru Prasad Digital Studio — Setup Guide

## Overview
A review-gated link portal. Each link asks viewers to leave a Google Maps review before revealing the destination (photos, drive links, etc.).

---

## Step 1: Supabase Setup

1. Go to your Supabase project: https://cvnropukrfdetzhptlhs.supabase.co
2. Open **SQL Editor** and run the entire contents of `supabase/schema.sql`
3. Go to **Authentication → Users** and click **"Invite user"** (or Add user) to create your admin account
4. Go to **Project Settings → API** and copy:
   - **Project URL** (already filled in `.env.local`)
   - **anon (public)** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role (secret)** key → `SUPABASE_SERVICE_ROLE_KEY`

---

## Step 2: Local Development

```bash
# Copy env template
cp .env.local.example .env.local

# Fill in the keys in .env.local
# NEXT_PUBLIC_SUPABASE_URL is already filled
# Add your anon key and service role key

# Install dependencies (already done)
npm install

# Start dev server
npm run dev
```

Open http://localhost:3000 — it redirects to /admin/login.

---

## Step 3: Deploy to Vercel

1. Push this project to a GitHub repo
2. Go to https://vercel.com → New Project → Import your repo
3. Add these **Environment Variables** in Vercel:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://cvnropukrfdetzhptlhs.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your anon key>
   SUPABASE_SERVICE_ROLE_KEY=<your service role key>
   NEXT_PUBLIC_APP_URL=https://your-vercel-domain.vercel.app
   ```
4. Click Deploy

---

## Step 4: Using the Admin Panel

1. Go to `https://your-domain.vercel.app/admin`
2. Login with the admin credentials you created in Supabase
3. Click **"New Link"** to create a redirect:
   - **Title**: e.g. "Sharma Wedding Photos"
   - **Slug**: e.g. `sharma-jan24` → becomes `your-domain.vercel.app/sharma-jan24`
   - **Google Maps Review URL**: From Google Business → Get more reviews → copy the link
   - **Destination URL**: Google Drive, WeTransfer, etc.
4. Share the generated link with your client

---

## How Clients Experience It

1. Client opens `your-domain.vercel.app/sharma-jan24`
2. Sees a beautiful dark page asking for a 5-star Google Maps review
3. Clicks "Open Google Maps Review" → Maps opens in a new tab
4. After reviewing, clicks "I've left my review" on the original tab
5. Confetti fires, the destination link is revealed, and auto-redirects in 5 seconds

---

## How to Get Your Google Maps Review URL

1. Open **Google Business Profile** (business.google.com)
2. Go to **Home → Get more reviews**
3. Copy the short link (looks like `https://g.page/r/XXXXX/review`)
