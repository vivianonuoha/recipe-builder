# Recipe Builder — Setup & Deployment Guide

A beautiful recipe form that saves directly to Google Sheets, including images uploaded to Google Drive.

---

## 1. Google Sheets Setup

### Create the Sheet
1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet
2. Name it **"My Recipes"** (or anything you like)

### Add the Apps Script Backend
1. In your sheet, go to **Extensions → Apps Script**
2. Delete any code in the editor
3. Copy the entire contents of `google-apps-script.js` and paste it in
4. In the Apps Script editor, select the function **`setupSheet`** from the dropdown and click **▶ Run**
   - This creates headers and formats the sheet automatically
   - Grant permissions when prompted (Google will ask you to authorize)
5. Click **Deploy → New deployment**
6. Click the gear ⚙️ icon → select **Web app**
7. Set:
   - **Description**: Recipe Builder API
   - **Execute as**: Me
   - **Who has access**: Anyone
8. Click **Deploy**
9. **Copy the Web App URL** — you'll need it next

---

## 2. Configure the Frontend

Open `index.html` and find this line near the top of the `<script>`:

```js
const APPS_SCRIPT_URL = '';
```

Paste your Web App URL between the quotes:

```js
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_ID/exec';
```

---

## 3. Deploy to Vercel

### Option A: Deploy via CLI

```bash
# Install Vercel CLI if you haven't
npm i -g vercel

# From the project directory
cd recipe-builder
vercel

# Follow the prompts — it will deploy as a static site
```

### Option B: Deploy via GitHub

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com), sign in, and click **"New Project"**
3. Import your GitHub repo
4. Vercel will auto-detect it as a static site
5. Click **Deploy**

### Option C: Drag & Drop

1. Go to [vercel.com/new](https://vercel.com/new)
2. Drag and drop the project folder
3. Done!

---

## What Gets Saved to Google Sheets

| Column | Content |
|--------|---------|
| Recipe Name | Name of the dish |
| Servings | Number of servings |
| Prep Time | Preparation time |
| Cook Time | Cooking time |
| Ingredients | Full ingredient list (newline separated) |
| Steps | Numbered steps (newline separated) |
| Image URL | Google Drive link to the uploaded photo |
| Date Added | ISO timestamp |

---

## Project Structure

```
recipe-builder/
├── index.html              ← The form (deploy this)
├── google-apps-script.js   ← Paste into Google Apps Script
└── README.md               ← This file
```

---

## Notes

- **Image handling**: Images are base64-encoded and sent to Google Apps Script, which saves them to a "Recipe Images" folder in your Google Drive and stores the shareable link in the sheet.
- **CORS**: The form uses `mode: 'no-cors'` for the fetch request, which works reliably with Google Apps Script.
- **No server needed**: The entire app is a single HTML file — Vercel serves it as a static site.
- **Max image size**: 2MB (configurable in the frontend validation).
