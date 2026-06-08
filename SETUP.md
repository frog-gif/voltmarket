# VoltMarket — Setup Guide

Follow these steps in order. Takes about 20 minutes total.

---

## STEP 1 — Create accounts (if you don't have them)

Sign up at these three sites. Use the same Google or GitHub account on all three to keep things simple.

1. **GitHub** → https://github.com/signup
2. **Supabase** → https://supabase.com → click "Start for free" → sign in with GitHub
3. **Vercel** → https://vercel.com/signup → sign in with GitHub

---

## STEP 2 — Set up Supabase

### 2a. Create a new project
1. Go to https://supabase.com/dashboard
2. Click **New Project**
3. Give it a name: `voltmarket`
4. Set a database password (save it somewhere, you may need it later)
5. Choose a region close to you (e.g. Singapore for Pakistan)
6. Click **Create new project** — wait about 1 minute for it to spin up

### 2b. Create the products table
1. In your project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Paste this exactly and click **Run**:

```sql
create table products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  price numeric,
  whatsapp text,
  image_url text,
  created_at timestamptz default now()
);
```

You should see "Success. No rows returned."

### 2c. Create the image storage bucket
1. Click **Storage** in the left sidebar
2. Click **New bucket**
3. Name it exactly: `product-images`
4. Toggle **Public bucket** to ON
5. Click **Save**

### 2d. Get your API keys
1. Click **Project Settings** (gear icon) in the left sidebar
2. Click **API**
3. Copy and save these two values — you'll need them soon:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)

---

## STEP 3 — Put the code on GitHub

### 3a. Create a new repository
1. Go to https://github.com/new
2. Name it `voltmarket`
3. Leave it **Public**
4. Do NOT tick "Add a README"
5. Click **Create repository**

### 3b. Upload the code files
1. On the repository page, click **uploading an existing file**
2. Drag and drop ALL the files from the `voltmarket` folder you downloaded:
   - `package.json`
   - `vite.config.js`
   - `index.html`
   - `.gitignore`
   - `.env.example`
   - The entire `src/` folder (with `main.jsx`, `App.jsx`, `index.css`, `supabase.js`)
3. Click **Commit changes**

> Tip: If GitHub doesn't let you drag a folder, upload the `src` files individually — they just need to be inside a folder called `src`.

---

## STEP 4 — Deploy on Vercel

1. Go to https://vercel.com/new
2. Click **Import** next to your `voltmarket` GitHub repository
3. Leave all settings as default
4. Scroll down to **Environment Variables** — this is important:
   - Click **Add**
   - Name: `VITE_SUPABASE_URL` → Value: your Supabase Project URL
   - Click **Add** again
   - Name: `VITE_SUPABASE_ANON_KEY` → Value: your Supabase anon key
5. Click **Deploy**
6. Wait about 1 minute — Vercel will give you a live URL like `voltmarket.vercel.app`

---

## STEP 5 — Test it

1. Open your live Vercel URL
2. Go to the **Sell** tab
3. Upload a photo, fill in the form, hit List Product
4. Switch to **Browse** — your product should appear!
5. Click **Purchase** on any product — the seller's WhatsApp number pops up

---

## Sharing with your instructor

Just send them the Vercel URL (e.g. `https://voltmarket-yourname.vercel.app`). No login needed — they can browse and list products right away.

---

## If something goes wrong

| Problem | Fix |
|---|---|
| Blank white page on Vercel | Check that environment variables are set correctly — no spaces around the values |
| Products not loading | Make sure the `products` table SQL ran successfully in Supabase |
| Image not uploading | Make sure the `product-images` bucket is set to **Public** |
| "Insert failed" error | Check the SQL ran with no errors — open Supabase → Table Editor → check if `products` table exists |

---

## File structure for reference

```
voltmarket/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── .env.example
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    └── supabase.js
```
