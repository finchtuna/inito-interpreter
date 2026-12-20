# Inito Fertility Hormone Chart Interpreter

> **Try It Now (1 Click — No Install, No Login):** **[Open Live Web App](https://finchtuna.github.io/inito-interpreter/)**

[![Preview of Inito Fertility Hormone Chart Interpreter](preview.svg)](https://finchtuna.github.io/inito-interpreter/)

## Problem & Clinical Context
People tracking fertility at home with urine hormone monitors (Inito E3G, Beta-LH, and PdG) often mistake an LH "Peak" for confirmed ovulation, struggle to read PCOS multi-peak charts, or miss medication factors—like taking daily ibuprofen during the fertile window (which can interfere with ovulation) or needing thyroid (TSH) optimization before conception. This tool applies women's-health pharmacist guardrails to interpret hormone patterns cleanly while always surfacing what home urine tests can and cannot tell you.

## Try It in 30 Seconds (No Coding Needed)
1. Click **[Open Live Web App](https://finchtuna.github.io/inito-interpreter/)**.
2. Switch between the **4 synthetic sample hormone charts** (*Normal Ovulatory Cycle*, *PCOS Multi-Peak*, *Short Luteal Phase + Age 36 / TSH 3.4*, and *Daily Ibuprofen Interaction*) and inspect the visual hormone curve.
3. Try editing **Age**, **TSH**, or **Current Medications** (e.g., type `Ibuprofen` or `Levothyroxine`) to see the pharmacist insights and doctor-referral guidance update live.

## Guardrails & Flow
Every chart runs through `engine.js` with strict input validation, clinical pattern checks, and mandatory scope disclosures verified by `tests/verify_inito.js`:

```text
Inito Urine Hormone Readings (E3G, Beta-LH, PdG) + Patient Context
        │
        ▼
  engine.js (validateIntake)   ← Rejects out-of-range age (14–60), cycle length, or TSH values
        │
        ▼
  engine.js (interpret)        ← Classifies cycle pattern + flags NSAIDs, TSH >2.5,
                                  levothyroxine timing, folic acid, & ASRM referral timelines
        │
        ▼
  tests/verify_inito.js        ← Automated check across all 4 patterns + 6 mandatory disclosures
        │
        ▼
  index.html / app.js          ← Interactive SVG hormone chart + plain-English pharmacist report
```

- **Never diagnoses:** Flags patterns that warrant clinician follow-up and always displays all **6 mandatory Inito limitations** (urine metabolites ≠ blood tests, Peak = LH surge rather than confirmed ovulation, consumer wellness device not FDA diagnostic).
- **Pharmacist scope checks:** Flags periovulatory NSAID use, preconception TSH >2.5 mIU/L, 4-hour separation between levothyroxine and prenatal iron/calcium, folic acid verification, and ASRM referral timelines (≥6 months if age ≥35; ≥12 months if <35).

## Inspect Before & After (`/sample_data`)
- **Synthetic Hormone Chart Inputs:** [`sample_data/01_input_cycle_charts.json`](sample_data/01_input_cycle_charts.json)
- **Structured Pharmacist Reports:** [`sample_data/02_output_pharmacist_reports.json`](sample_data/02_output_pharmacist_reports.json)
- **Automated Verification Log:** [`sample_data/03_output_guardrail_verification.txt`](sample_data/03_output_guardrail_verification.txt)

## Run Locally
- **Open directly:** Double-click `index.html` (no install or API key needed).
- **Run verification checks:** `node tests/verify_inito.js`

*Disclaimer: Educational prototype only—not medical advice or a diagnostic tool. Always consult an OB/GYN or reproductive endocrinologist for medical decisions.*
