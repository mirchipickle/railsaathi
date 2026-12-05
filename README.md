# RailSaathi 🚆

**Less uncertainty. Better travel decisions.**

RailSaathi is an educational Product Management prototype of a bilingual (**English & हिंदी**) WhatsApp-based post-booking decision assistant for Indian railway passengers holding waitlisted (WL) and RAC tickets.

> **Educational Prototype Disclosure:** All railway data in this project is simulated. RailSaathi does **not** connect to real IRCTC or Indian Railways systems.

---

## 1. Project Structure

```text
RailSaathi/
├── .env.example                 # Template for secret environment variables
├── .gitignore                   # Ensures .env.local and build files stay out of Git
├── package.json                 # Dependencies and npm scripts
├── vitest.config.mts            # Test runner configuration
├── src/
│   ├── app/
│   │   ├── page.tsx             # RailSaathi product landing page
│   │   ├── layout.tsx           # Shared page layout & fonts (English + Hindi)
│   │   ├── globals.css          # Tailwind CSS & brand color theme
│   │   └── api/
│   │       ├── health/route.ts  # GET /api/health — health-check JSON endpoint
│   │       └── whatsapp/route.ts# POST /api/whatsapp — Twilio WhatsApp webhook
│   ├── components/
│   │   └── RailSaathiLogo.tsx   # Railway-inspired SVG brand logo
│   └── lib/
│       ├── chatbot.ts           # Stateless English/Hindi chatbot logic
│       └── twilio.ts            # Twilio webhook signature validation & TwiML
└── tests/
    ├── chatbot.test.ts          # Unit tests for chatbot replies
    └── api.test.ts              # Tests for /api/health, TwiML & webhook security
```

---

## 2. How to Start and Stop the Application (Windows)

Open **PowerShell** inside the `RailSaathi` folder:

1. **Install dependencies** (only needed once, or after adding packages):
   ```powershell
   npm.cmd install
   ```
   *(Tip: Using `npm.cmd` avoids Windows PowerShell's default `.ps1` script restriction. If you want plain `npm` to work, run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once.)*

2. **Start the development server:**
   ```powershell
   npm.cmd run dev
   ```
   - Open your browser to **http://localhost:3000** for the landing page.
   - Open **http://localhost:3000/api/health** to check the health endpoint.

3. **Stop the application:**
   - Click inside the PowerShell window and press **`Ctrl + C`** (if asked `Terminate batch job (Y/N)?`, press **`Y`** and **Enter**).

4. **Run in production mode locally (optional):**
   ```powershell
   npm.cmd run build
   npm.cmd run start
   ```

---

## 3. How to Run Tests & Quality Checks

Run the automated test suite (uses synthetic test-only credentials—no real Twilio account calls):

```powershell
npm.cmd test
```

Run code linting and production build verification:

```powershell
npm.cmd run lint
npm.cmd run build
```

---

## 4. How to Configure Environment Variables Securely

1. Make a copy of `.env.example` in the `RailSaathi` folder and rename the copy to **`.env.local`**.
2. Open `.env.local` and fill in your own values:
   - `TWILIO_ACCOUNT_SID`: Found on your Twilio Console home screen (starts with `AC...`).
   - `TWILIO_AUTH_TOKEN`: Found under Account Info on your Twilio Console (used to verify that incoming WhatsApp requests genuinely come from Twilio).
   - `TWILIO_WHATSAPP_NUMBER`: Your Twilio WhatsApp Sandbox number (for example `whatsapp:+14155238886`).
   - `APP_BASE_URL`: Your public website URL without a trailing slash (for example `http://localhost:3000` locally, or `https://your-app.vercel.app` after deploying).
3. **Never share `.env.local` in chat or upload it to GitHub.** The `.gitignore` file automatically blocks `.env.local` from being tracked by Git.

---

## 5. Future Step: Uploading the Project to GitHub

*(Do this only when you are ready to back up your code to GitHub.)*

1. Create a new empty repository named **`railsaathi`** on GitHub (do **not** add a README or `.gitignore` on GitHub since you already have them locally).
2. In PowerShell inside `RailSaathi`, check what will be committed (verify `.env.local` is **not** listed):
   ```powershell
   git status
   ```
3. Stage, commit, and push your files:
   ```powershell
   git add .
   git commit -m "Initialize RailSaathi v0.1 foundation"
   git branch -M main
   git remote add origin https://github.com/<your-username>/railsaathi.git
   git push -u origin main
   ```

---

## 6. Future Step: Deploying to Vercel

*(Do this after uploading to GitHub.)*

1. Log in to **Vercel** and click **Add New → Project**.
2. Import your **`railsaathi`** GitHub repository (Vercel automatically detects Next.js).
3. Under **Environment Variables**, add the four keys from `.env.example`:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_WHATSAPP_NUMBER`
   - `APP_BASE_URL` (set this to your live Vercel URL, e.g., `https://railsaathi.vercel.app`, with no trailing slash).
4. Click **Deploy**.
5. Once deployed, test `https://<your-vercel-domain>/api/health` in your browser to confirm `{"status":"ok",...}`.

---

## 7. Future Step: Connecting the Twilio WhatsApp Webhook

*(Do this after deploying to Vercel so Twilio has a public HTTPS URL.)*

1. Open **Twilio Console → Messaging → Try it out → Send a WhatsApp message → Sandbox settings**.
2. Under **"WHEN A MESSAGE COMES IN"**, paste:
   ```text
   https://<your-vercel-domain>/api/whatsapp
   ```
3. Set the HTTP method to **`POST`** and click **Save**.
4. Make sure `APP_BASE_URL` in Vercel's Environment Variables exactly matches `https://<your-vercel-domain>` (no trailing `/`), otherwise Twilio signature verification will reject requests with `403`.
5. Send **`Hi`** or **`Namaste`** to your Twilio Sandbox WhatsApp number to test RailSaathi live!
