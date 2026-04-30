# StockMeta Pro 🎨

> AI-powered bulk metadata generator for stock photo contributors.  
> Supports **Adobe Stock, Shutterstock, 123RF, Freepik, Vecteezy, Pond5**.  
> Powered by **OpenAI GPT-4o Vision** or **Google Gemini 2.0 Flash**.

---

## ✨ Features

| Feature | Detail |
|---|---|
| **Bulk upload** | Drag-and-drop JPEG, PNG, WebP, EPS, AI files (50 MB/batch) |
| **AI Vision** | GPT-4o analyses actual image content for accurate metadata |
| **6 Platforms** | Platform-specific titles, descriptions, keywords per image |
| **CSV Export** | Correct column headers for each stock platform |
| **Bulk edit** | Override title/description/keywords for all selected images |
| **Bilingual UI** | English / বাংলা (Bengali) with full translation |
| **Dark / Light** | Theme auto-detects system preference, persists in localStorage |
| **Draft saving** | Edits persist across page refreshes via localStorage |
| **Concurrency** | 3 AI requests at a time — avoids rate limits |
| **Key security** | API key stored only in sessionStorage, sent server-side |

---

## 🚀 Quick Start

### 1. Clone / download the project

```bash
git clone <your-repo-url>
cd stockmeta-pro
```

### 2. Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Environment variables (optional)

```bash
cp .env.local.example .env.local
```

> **No env vars are required.** Users paste their own API key via the UI.  
> The app calls `/api/generate` (Next.js route) which forwards the key to OpenAI/Gemini.  
> The key is **never stored** — only held in `sessionStorage` for the current browser tab.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Build for production

```bash
npm run build
npm run start
```

---

## 🔑 Getting an API Key

### OpenAI (GPT-4o Vision)

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Click **Create new secret key**
3. Add billing credits ($5–10 to start)
4. Cost: ~$0.01–$0.05 per image

### Google Gemini 2.0 Flash

1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Click **Create API Key**
3. Free tier available for moderate usage

---

## 📁 Project Structure

```
stockmeta-pro/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts          # Server-side AI call (key never exposed)
│   ├── globals.css               # CSS variables for theming
│   ├── layout.tsx                # Root layout + fonts
│   └── page.tsx                  # Main dashboard
├── components/
│   ├── BulkEditModal.tsx         # Bulk override modal
│   ├── Dropzone.tsx              # Drag-and-drop file uploader
│   ├── ExportModal.tsx           # CSV export with platform presets
│   ├── GuideModal.tsx            # Bilingual API key guide
│   ├── Header.tsx                # Logo, lang switcher, theme toggle
│   ├── ImageCard.tsx             # Per-image card with editable metadata
│   ├── Sidebar.tsx               # API key, platform selection, options
│   ├── ThemeScript.tsx           # Prevents FOUC on dark mode
│   └── Toaster.tsx               # Global toast notifications
├── lib/
│   ├── ai-client.ts              # OpenAI + Gemini API clients
│   ├── bn.json                   # Bengali translations
│   ├── csv-generator.ts          # CSV builder with platform formats
│   ├── en.json                   # English translations
│   ├── platforms.ts              # Platform configs + CSV headers
│   ├── store.ts                  # Zustand global state
│   └── useTranslation.ts         # i18n hook
├── types/
│   └── index.ts                  # All TypeScript interfaces
├── public/
│   └── favicon.svg
├── .env.local.example
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## 📊 CSV Formats by Platform

| Platform | Columns |
|---|---|
| Adobe Stock | Filename, Title, Description, Keywords |
| Shutterstock | filename, description, keywords, categories, editorial, mature_content, illustration |
| 123RF | file_name, title, description, keywords |
| Freepik | filename, title, description, tags |
| Vecteezy | filename, title, description, keywords |
| Pond5 | filename, title, description, keywords, prompt |

---

## 🛡 Security

- API keys are stored in **`sessionStorage`** only (cleared when tab closes)
- Keys are sent to **`/api/generate`** (Next.js server route) — never exposed in client JS
- No database, no server-side key storage
- Images are base64-encoded client-side and sent to the API route for vision analysis

---

## 🌐 Deployment

Deploy to **Vercel** (recommended):

```bash
npm install -g vercel
vercel
```

Or **Docker**:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm ci && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📝 License

MIT — free to use, modify, and deploy.
