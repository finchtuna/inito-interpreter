# Inito Interpreter — Build Plan

## Session 1: Foundation + Client Setup

### Task 1: Project Scaffolding
- [x] Initialize Next.js 14 (App Router) with Tailwind CSS
- [x] Configure ESLint + Prettier
- [x] Install and configure shadcn/ui
- [x] Add shadcn components: Button, Card, Input
- [x] Create project structure per CLAUDE.md
- [x] Create stub pages: `/` (landing) and `/analyze` (main flow)
- [x] Verify `npm run dev` works

### Task 2: Client Libraries + Environment
- [ ] Create `lib/claude.js` — Claude API client wrapper
- [ ] Create `lib/stripe.js` — Stripe client setup
- [ ] Create `.env.local.example` with all required env vars
- [ ] Create `lib/constants.js` with intake form options + hormone reference ranges

---

## Session 2: Landing Page

### Task 3: Landing Page Components
- [x] Build Hero section (headline, subtext, CTA button)
- [x] Build HowItWorks section (3-step visual: Upload → Intake → Report)
- [x] Build Disclaimer section (pharmacist credentials + legal)
- [x] Build Footer
- [x] Mobile-responsive, design system colors

---

## Session 3: Intake Form

### Task 4: Comprehensive Intake Form
- [x] Build multi-field intake form with validation
- [x] Fields: name, age, height/weight, cycle info, TTC duration, conditions, meds, pregnancy history, labs, primary concern
- [x] Use shadcn form components
- [x] Client-side validation
- [x] Store form state (React state or form library)

---

## Session 4: PDF Upload + Parsing

### Task 5: PDF Uploader Component
- [x] Drag-and-drop + file picker upload
- [x] File validation (PDF only, size limit)
- [x] Preview thumbnail of uploaded PDF
- [x] Extract data: send to Claude Vision API for chart + table parsing

### Task 6: Claude Integration for PDF Analysis
- [x] Build prompt template that includes:
  - Inito chart image (vision)
  - Data table values
  - Full intake form data
  - Pharmacist context + disclaimer framing
  - Inito device limitations
- [x] Parse Claude response into structured report sections

---

## Session 5: Report Display

### Task 7: Report View
- [x] Build ReportView component with all 8 sections
- [x] Clean typography, section headers, expandable sections
- [x] Disclaimer banner at top and bottom
- [x] Mobile-optimized layout

---

## Session 6: Polish + Deploy

### Task 8: Integration Testing
- [x] End-to-end flow: landing → intake → upload → report
- [x] Error handling (bad PDF, API failures, etc.)
- [x] Loading states and animations

### Task 9: Deploy
- [x] Set up Vercel project
- [x] Configure environment variables
- [x] Deploy and test production build
- [ ] Share with Facebook group for beta feedback

---

## Future Sessions (Post-MVP)
- Auth (NextAuth.js or Clerk)
- Supabase database integration (store profiles + reports)
- Stripe payments (freemium gate)
- Follow-up chat (paid tier)
- Multi-cycle tracking and trend analysis
- Email report option
