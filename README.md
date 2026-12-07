# RailSaathi

**Less uncertainty. Better travel decisions.**

RailSaathi is a bilingual (**English & हिंदी**) conversational railway journey assistant web prototype (Phase 1.1) that helps passengers understand their ticket status, explore alternative trains and routes, and make informed travel decisions.

> **Educational Prototype Disclosure:** All railway ticket statuses, seat availability, train tracking previews, and reservation charts in Phase 1.1 use **simulated railway data**. RailSaathi is **not** affiliated with Indian Railways or IRCTC and does not connect to live railway booking systems.

---

## 1. Step-by-Step Guide: How to Use RailSaathi

You can use RailSaathi directly in your web browser—no WhatsApp setup, Twilio account, or sign-in is required.

### Step 1: Open the App
1. Start the local server (see [Section 4](#4-how-to-start-and-stop-the-application-windows)) and open **http://localhost:3000**.
2. On the landing page, you can switch between **English** and **हिंदी** using the top-right pill, review what is live vs. planned, and click **Start Chat** (or open **http://localhost:3000/chat** directly).

### Step 2: Choose Your Chat Language
- Tap **English (1)** or **हिंदी (2)** — or type `1` or `2` in the message box and press **Send**.
- You can switch languages at any time using the **Language** button in the chat header.

### Step 3: Enter or Pick a 10-Digit Demo PNR
- Type any 10-digit demo PNR between **`0000000001`** and **`0000000016`**, tap one of the quick-reply PNR buttons below the chat, or open **Demo PNRs (16)** in the top-right of the chat header.
- Leading zeros (such as `0000000001`) are preserved automatically.
- Real PNR numbers are never stored or transmitted. Invalid formats (fewer/more than 10 digits or letters) and unknown PNRs are safely handled.

### Step 4: Review Your Ticket Summary Card
RailSaathi displays a compact, color-coded ticket card:
- **Green:** Confirmed (`CNF`)
- **Blue:** Reservation Against Cancellation (`RAC`)
- **Amber:** Waitlisted (`WL`, `GNWL`, `RLWL`, `PQWL`, `TQWL`, `RQWL`) or `Mixed` passenger statuses
- **Red:** Cancelled (`CAN`) or fully waitlisted e-ticket after chart preparation

Each card separates **Booking Status**, **Current Status**, **Chart Status**, **Ticket Type** (`E-Ticket` / `Counter Ticket`), and **Passenger-Level Status** (for multi-passenger bookings). Tap **Know More** inside a card to read simple explanations of quota rules, e-ticket vs. counter ticket differences, and why `REGRET` is an availability result rather than a ticket status.

### Step 5: Take Contextual Next Actions
Depending on your ticket status, relevant action buttons appear automatically:

- **Waitlisted Tickets (`WL`, `GNWL`, `RLWL`, `RLGN`, `PQWL`, `TQWL`, `RQWL`, `RSWL`):**
  1. Tap **Find Alternative Trains and Routes**.
  2. Toggle your travel flexibility preferences (travel date, travel class, nearby boarding/destination stations, connecting trains, budget limit, or max duration)—your route, date, and class are pre-filled from your PNR.
  3. Tap **Show Alternative Journeys** to view options, select 2 or more to **Compare** side-by-side, or click **Book on IRCTC** to visit the official IRCTC website.
  4. Tap **Compare WL Types** to understand differences between `GNWL` (often called `GLWL`), `RLWL`, `RLGN`, `PQWL`, `TQWL` (formerly `CKWL`), `RSWL`, `RQWL`, and `REGRET`.
  5. You can also tap **Track My PNR**, **Check Confirmation Chances** (explains why historical data is required—no fabricated percentages are shown), **Understand My Ticket Status**, or **What Should I Do?**.
- **Partially Confirmed / Mixed Group Tickets:**
  - If the reservation chart is **already prepared** (e.g., `0000000013`), RailSaathi displays chart availability right inside the ticket card and lets you tap **See Vacant & Station-Wise Seats (TTE)** to view currently vacant berths and berths becoming vacant at upcoming stations so you can consult the TTE.
- **RAC Tickets:**
  - Tap **Understand RAC**, **Track My PNR**, **Find Alternatives**, **View Journey Details**, or **Check Confirmation Chances**.
- **Confirmed Tickets (`CNF`):**
  - Tap **View Coach and Berth Details**, **Track My Train** (companion preview), **View Reservation Chart** (mock chart + official IRCTC online charts link), **Set Arrival Reminder** (choose **15** or **30 minutes** before arrival and test the foreground browser alarm preview), or **View Journey Details**.
- **Fully Waitlisted E-Ticket After Chart Preparation / Cancelled (`CAN`):**
  - Tap **Understand My Ticket Status** / **View Cancellation Status**, **Understand Refund Process**, **Find Alternative Trains and Routes**, or **Visit Official IRCTC Website**.

### Step 6: Navigate Anytime
Use the chat header toolbar or quick replies at any time:
- **Help** — View usage tips without losing your current conversation
- **Language** — Switch between English and हिंदी
- **Main Menu** — Return to PNR entry
- **View Ticket** — Jump back to your active ticket summary card
- **Restart** — Clear the chat and start a fresh session

---

## 2. Demo PNR Reference Scenarios

| Demo PNR | Scenario |
|---|---|
| `0000000001` | `GNWL 12` (Charminar Express, HYB → MAS, 3A, Chart Not Prepared) |
| `0000000002` | `WL 25` (Mumbai Rajdhani Express, NDLS → MMCT, 3A) |
| `0000000003` | `RAC 4` (Tamil Nadu Express, NDLS → MAS, SL) |
| `0000000004` | Fully waitlisted e-ticket after chart preparation (Red status) |
| `0000000005` | Confirmed ticket (`CNF`, Coach A2, Berth 18 Lower, Chart Prepared) |
| `0000000006` | Mixed passenger statuses (`1 CNF`, `1 RAC 2`, `1 WL 3`) |
| `0000000007` | Simulated data retrieval failure (`DATA_UNAVAILABLE`) |
| `0000000008` | `RLWL 8` (Remote Location Waiting List) |
| `0000000009` | `PQWL 6` (Pooled Quota Waiting List) |
| `0000000010` | `TQWL 10` (Tatkal Waiting List) |
| `0000000011` | Cancelled ticket (`CAN`) |
| `0000000012` | `RQWL 5` (Request Waiting List — Counter Ticket) |
| `0000000013` | Partially Confirmed Group Booking (`2 CNF`, `1 WL 2`) — **Chart Prepared** with vacant & station-wise upcoming vacant seats (TTE consultation) |
| `0000000014` | `RSWL 4` (Roadside Station Waiting List) |
| `0000000015` | `RLGN 7` (Remote Location General Waiting List) |
| `0000000016` | Fully waitlisted **Counter Ticket** (`WL 6`) after chart preparation (Red status) |

---

## 3. Project Structure

```text
railsaathi/
├── .env.example                      # Optional template for future integrations
├── .gitignore                        # Keeps .env.local, node_modules, and .next out of Git
├── package.json                      # Dependencies and npm scripts
├── vitest.config.mts                 # Vitest test runner configuration
├── data/
│   └── processed/                    # Compacted CC0 railway datasets (stations, trains, schedules) for Vercel
├── scripts/
│   └── build-rail-data.mjs           # Builds data/processed/*.min.json from raw open-source dumps
├── src/
│   ├── app/
│   │   ├── page.tsx                  # RailSaathi landing page (/)
│   │   ├── chat/page.tsx             # Standalone conversational web app (/chat)
│   │   ├── layout.tsx                # Shared root layout & typography
│   │   ├── globals.css               # Tailwind CSS v4 & brand color tokens
│   │   └── api/
│   │       ├── alternatives/route.ts # POST /api/alternatives — searches real open-source schedules
│   │       ├── health/route.ts       # GET /api/health — health-check JSON endpoint
│   │       └── whatsapp/route.ts     # Preserved legacy webhook (inactive in Phase 1.1)
│   ├── components/
│   │   ├── ChatInterface.tsx         # Conversational chat shell, header toolbar & composer
│   │   ├── ChatCards.tsx             # Status cards, Know More, preferences, compare & alarm UI
│   │   ├── LandingPageClient.tsx     # Bilingual landing page component
│   │   └── RailSaathiLogo.tsx        # Railway-inspired SVG brand logo
│   └── lib/
│       ├── mockRailwayData.ts        # Separated simulated PNR, route, tracking & chart repository
│       ├── serverRailIndex.ts        # Server-only index over data/processed/ (DataMeet CC0)
│       ├── webChatEngine.ts          # Deterministic bilingual Phase 1.1 conversation engine
│       ├── landingContent.ts         # Bilingual landing page copy
│       ├── chatbot.ts                # Preserved legacy v0.1 stateless helper
│       └── twilio.ts                 # Preserved legacy webhook signature helper (inactive)
└── tests/
    ├── mockRailwayData.test.ts       # Tests for 16 demo PNRs, errors & REGRET availability
    ├── serverRailIndex.test.ts       # Tests for real open-source station, schedule & /api/alternatives
    ├── webChatEngine.test.ts         # Tests for Phase 1.1 chat flows, actions & guardrails
    ├── landingContent.test.ts        # Tests for English & Hindi landing copy parity
    ├── chatbot.test.ts               # Unit tests for legacy stateless chatbot helper
    └── api.test.ts                   # Tests for /api/health & preserved webhook validation
```

---

## 4. How to Start and Stop the Application (Windows)

Open **PowerShell** inside the `railsaathi` folder (no `.env.local` file is needed for Phase 1.1):

1. **Install dependencies** (only needed once, or after pulling new dependencies):
   ```powershell
   npm.cmd install
   ```
   *(Using `npm.cmd` avoids PowerShell's default `.ps1` execution policy restriction.)*

2. **Start the development server:**
   ```powershell
   npm.cmd run dev
   ```
   - Landing page: **http://localhost:3000**
   - Web chat app: **http://localhost:3000/chat**
   - Health endpoint: **http://localhost:3000/api/health**

3. **Or run the production build locally:**
   ```powershell
   npm.cmd run build
   npm.cmd run start
   ```

4. **Stop the server:**
   - Click inside the PowerShell window and press **`Ctrl + C`** (confirm `Y` if prompted).

---

## 5. Tests & Quality Checks

Run the full verification suite locally:

```powershell
npm.cmd test
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd run build
```

---

## 6. Future Scope (Phases 2–4 & Messaging Channels)

The current Phase 1.1 web prototype runs completely standalone with simulated railway data. Planned future phases include:

- **Phase 2 — Supabase Persistence:** Replace `mockRailwayRepository` in `src/lib/mockRailwayData.ts` with a Supabase-backed repository for persistent chat sessions, saved language preferences, and booking/route records.
- **Phase 3 — Live Tracking & Background Notifications:** Connect authorized railway status feeds for real-time train tracking and implement opt-in push/background arrival alarms (replacing the current foreground-only preview).
- **Phase 4 — Historical Confirmation Modeling & Full Alternatives:** Train and validate confirmation probability models using reliable historical railway data, and expand full alternative route recommendations.
- **Future Messaging Integration (Twilio / WhatsApp):** WhatsApp messaging via Twilio is **not integrated or active** in Phase 1.1. Legacy scaffolding (`src/app/api/whatsapp/route.ts`, `src/lib/twilio.ts`, and `.env.example`) is preserved strictly for future channel expansion once authorized data and messaging workflows are ready.

---

## 7. Deployment Notes (GitHub & Vercel)

- Keep `.env.local` and any real credentials out of version control (`.gitignore` excludes `.env*` except `.env.example`).
- When deploying to **Vercel** in future phases, import the GitHub repository (Next.js is detected automatically) and verify `GET /api/health` returns `{"status":"ok",...}`.
