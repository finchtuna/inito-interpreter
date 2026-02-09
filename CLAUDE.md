# Inito Interpreter

## Project Overview
A web app where Inito fertility tracker users upload their chart PDF + complete a health intake form to receive a personalized, pharmacist-guided hormone analysis report powered by Claude AI.

**Creator**: Pharmacist specializing in women's health
**Target Users**: Inito fertility tracker users (TTC community), initially from Facebook group "Inito Hormone Chart Stalkers"
**Core Value**: Whole-picture analysis (full cycle data + medical history), not fragmented Facebook advice

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **AI**: Claude API (Anthropic SDK) — vision for chart + text analysis of data table
- **Database**: Supabase (Postgres)
- **Auth**: NextAuth.js or Clerk
- **Payments**: Stripe (freemium model)
- **Hosting**: Vercel
- **Linting**: ESLint + Prettier

## Project Structure
```
inito-interpreter/
├── CLAUDE.md
├── docs/
│   ├── plan.md
│   ├── corrections.md
│   └── progress.md
├── public/
│   └── (static assets)
├── src/
│   ├── app/
│   │   ├── layout.js          # Root layout with fonts, metadata
│   │   ├── page.js            # Landing page (/)
│   │   ├── globals.css         # Tailwind + custom styles
│   │   └── analyze/
│   │       └── page.js         # Main flow: intake + upload + report (/analyze)
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── landing/            # Landing page sections
│   │   │   ├── Hero.jsx
│   │   │   ├── HowItWorks.jsx
│   │   │   ├── Disclaimer.jsx
│   │   │   └── Footer.jsx
│   │   ├── intake/             # Intake form components
│   │   │   ├── IntakeForm.jsx
│   │   │   └── IntakeSteps.jsx
│   │   ├── upload/             # PDF upload components
│   │   │   └── PdfUploader.jsx
│   │   └── report/             # Report display components
│   │       ├── ReportView.jsx
│   │       └── ReportSection.jsx
│   └── lib/
│       ├── claude.js           # Claude API client + prompt engineering
│       ├── stripe.js           # Stripe client setup
│       ├── supabase.js         # Supabase client setup
│       ├── parsePdf.js         # PDF parsing utilities
│       └── constants.js        # Intake form options, hormone ranges, etc.
├── .env.local.example
├── .eslintrc.json
├── .prettierrc
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Design System
- **Palette**: Soft, feminine, clinical-but-warm (lavender, blush pink, teal accents, clean whites)
- **Typography**: Inter or similar clean sans-serif
- **Tone**: Friendly, reassuring, professional — NOT clinical/cold
- **Mobile-first**: Most users will come from Facebook on their phones
- **Accessibility**: WCAG 2.1 AA minimum

## User Flow
1. **Landing Page** (`/`) — credentials, disclaimer, CTA
2. **Analyze Page** (`/analyze`) — multi-step:
   - Step 1: Comprehensive intake form
   - Step 2: Upload Inito PDF
   - Step 3: View generated report

## Intake Form Fields (Comprehensive)
- Name
- Age
- Height / Weight
- Average cycle length + regularity
- Last menstrual period (LMP) date
- How long TTC (months)
- Known conditions (multi-select: PCOS, thyroid, endometriosis, none, other)
- Current medications & supplements (free text)
- Pregnancy history (prior pregnancies, losses, live births)
- Recent labs (optional: AMH, TSH, progesterone values)
- Primary concern / question about their chart (free text)

## Report Sections
1. **Chart Summary** — plain-English cycle overview
2. **Hormone Breakdown** — E3G, LH (alpha + beta), PdG, FSH patterns
3. **Ovulation Assessment** — confirmed? likely timing? evidence
4. **Fertility Window** — when it opened/closed, optimal timing
5. **Personalized Insights** — based on their meds, conditions, history
6. **Inito Limitations** — what the device can/cannot tell you
7. **When to See Your Doctor** — red flags specific to their chart + history
8. **Pharmacist Notes** — OTC/supplement considerations within PharmD scope

## Inito Data Format (from PDF export)
- **Page 1**: Visual hormone chart (color lines for E3G, beta-LH, alpha-LH, PdG, FSH)
- **Page 2**: Data table with columns: CD, Date, Time, Fertility (Low/High/Peak/PdG Rise), E3G (ng/ml), beta-LH (mIU/ml), alpha-LH (mIU/ml), PdG (ug/ml), FSH (mIU/ml)

## Monetization (Freemium)
- **Free**: 1 full report per cycle (upload + intake + report)
- **Paid**: Follow-up Q&A chat, multi-cycle tracking, trend analysis

## Disclaimers (MUST appear prominently)
- "This tool is for educational purposes only and does not constitute medical advice."
- "Created by a licensed pharmacist specializing in women's health."
- "Always consult your healthcare provider before making medical decisions."
- "Inito measures urine metabolites, not serum hormone levels. Results should be interpreted accordingly."

## Key Constraints
- DO NOT provide diagnosis
- DO NOT replace doctor visits
- DO emphasize Inito limitations (urine vs serum, timing sensitivity, etc.)
- DO encourage users to share reports with their provider
- All AI prompts must include pharmacist context + disclaimer framing

## Commands
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — run ESLint
- `npx prettier --write .` — format code
