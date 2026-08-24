# Marginalia — Document Summary Assistant

Upload a PDF or a scanned image, and get an AI-generated summary (short / medium / long) with key points — powered entirely by free-tier services: **Groq** for summarization, **pdf-parse** for PDF text extraction, and **Tesseract.js** for OCR on images.

## Stack
- **Frontend:** React + Vite (plain CSS, no paid UI kit)
- **Backend:** Node.js + Express
- **AI:** Groq API (free tier) — `llama-3.3-70b-versatile`
- **Text extraction:** `pdf-parse` (PDFs), `tesseract.js` (OCR for images)

## Project structure
```
document-summary-assistant/
├── backend/     # Express API: upload, extract text, call Groq, return summary
└── frontend/    # React UI: upload, length picker, summary display
```

## 1. Get a free Groq API key
1. Go to https://console.groq.com/keys
2. Sign up (free) and create an API key.
3. Copy it — you'll paste it into the backend `.env` file below.

## 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Open `.env` and fill in the values (see **Environment variables** section below).

```bash
npm run dev     # starts on http://localhost:5000 (uses nodemon)
# or
npm start
```

## 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
```
The default `.env` already points at `http://localhost:5000/api`, which matches the backend above.

```bash
npm run dev     # starts on http://localhost:5173
```

Open http://localhost:5173, upload a PDF or image, pick a summary length, and click **Generate summary**.

## Environment variables

### `backend/.env`
| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | **Yes** | Your free API key from https://console.groq.com/keys |
| `GROQ_MODEL` | No (has default) | Groq model id. Default: `llama-3.3-70b-versatile`. `llama-3.1-8b-instant` is a faster/cheaper alternative. |
| `PORT` | No (default `5000`) | Port the Express server listens on. |
| `CLIENT_ORIGIN` | **Yes for CORS** | Comma-separated allowed frontend origin(s), e.g. `http://localhost:5173,https://your-app.vercel.app` |
| `MAX_FILE_SIZE_MB` | No (default `10`) | Max upload size in MB. |

### `frontend/.env`
| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | **Yes** | Base URL of the backend API, e.g. `http://localhost:5000/api` locally, or `https://your-backend.onrender.com/api` once deployed. |

> Never commit real `.env` files — only `.env.example` is checked into git.

## Deployment (free tier)

**Frontend → Vercel**
1. Push this repo to GitHub.
2. Import the `frontend` folder as a new Vercel project (framework preset: Vite).
3. Set the environment variable `VITE_API_URL` to your deployed backend URL + `/api`.
4. Deploy.

**Backend → Render**
1. New → Web Service → connect the repo, set root directory to `backend`.
2. Build command: `npm install`. Start command: `npm start`.
3. Add environment variables: `GROQ_API_KEY`, `GROQ_MODEL`, `CLIENT_ORIGIN` (your Vercel URL), `MAX_FILE_SIZE_MB`.
4. Deploy, then copy the resulting URL into the frontend's `VITE_API_URL`.

(Backend can also be deployed to Vercel using serverless functions or Railway/Fly.io free tiers — Render is used here because it runs a persistent Node process, which suits Tesseract.js OCR workloads better than serverless cold starts.)

## Approach (write-up)

Marginalia extracts text server-side — `pdf-parse` for text-based PDFs, `tesseract.js` OCR for scanned images — then sends the extracted text to Groq's free-tier `llama-3.3-70b-versatile` model with a strict JSON-response prompt to generate a summary and key points. The length control (short/medium/long) adjusts the prompt instructions and `max_tokens`. The frontend is a two-panel React app: an intake panel (drag-and-drop upload, length picker) and a "page" panel styled like an annotated document, with the AI's first sentence visually highlighted and key points shown as margin notes. All error states (unsupported file, unreadable scan, oversized upload, missing API key) are caught and surfaced as readable messages rather than raw stack traces. Everything runs on free tiers: Groq's free API quota, Vercel for the frontend, and Render for the backend.

## Notes & limitations
- Scanned/image-only PDFs (no embedded text layer) will fail PDF parsing — convert them to an image first and upload as PNG/JPG so OCR handles it.
- OCR accuracy depends on scan quality; skewed or low-resolution images summarize less reliably.
- Very long documents are truncated (~60k characters) before being sent to Groq to keep requests fast and within free-tier limits.
