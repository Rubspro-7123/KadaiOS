# Run the current local prototype

This prototype uses synthetic JSON data. It does not yet connect to Supabase, Gemini, Sarvam, GitHub deployments or messaging providers.

Install Python 3.12 and Node.js 22 LTS from their official websites. Open two PowerShell terminals in the KadaiOS project directory.

## Backend terminal

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload --port 8000
```

Open http://127.0.0.1:8000/health to see the API status.

## Frontend terminal

```powershell
Set-Location frontend
npm install
npm run dev
```

Open http://localhost:3000. Try “What is Ravi's salary?” and “Show stock”. Voice input uses browser speech recognition where available and may require microphone permission. Browser speech services may process audio remotely. Use synthetic speech only.

## Integration status

The frontend forwards /api requests to the local backend on port 8000. The backend reads data/fixtures/kora_brew_bar.json. The chatbot currently uses deterministic keyword matching. It has no language model integration yet. Tamil speech recognition availability depends on the browser and device.

Supabase persistence, the full menu and sales history, AI model calls, OCR, action approval, hosted deployment and the remaining screens are unfinished. No GitHub push or deployment has been performed.
