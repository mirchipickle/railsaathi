# RailSaathi V2 — Data Sources & Integration Documentation

## 1. Legitimate Indian Railways Data Integrations
- **IRCTC Official / CRIS (Centre for Railway Information Systems):**
  - **Access & Auth:** Requires commercial B2B partner onboarding, IP whitelisting, and signed API credentials. Not available for unauthenticated or student educational prototypes.
  - **Cost & Limitations:** Commercial licensing fees and strict rate limits apply.
- **NTES (National Train Enquiry System):**
  - **Access & Auth:** Public web portal (`enquiry.indianrail.gov.in/mntes/`) for train schedules and running status. No free public REST API.
- **Unauthorized Scraping:** Explicitly excluded per project scope and platform terms.

## 2. RailSaathi V2 Dual-Mode Architecture
1. **Demo Mode (`mode: "demo"`):**
   - Uses simulated educational scenarios (`0000000001` WL 14, `0000000002` RAC 8, `0000000003` CNF) and simulated alternative trains.
   - All items are labeled `verificationStatus: "simulated"` with source `"RailSaathi Demo Dataset"`.
2. **Real Journey Mode (`mode: "real_verified"`):**
   - User-provided verified data entered from authorized platforms (IRCTC, RailOne, NTES).
   - Missing availability or fare is labeled `unverified` and **never** substituted with simulated data.
   - Raw 10-digit PNRs are never persisted to `sessionStorage` or external storage.
