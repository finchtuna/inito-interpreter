/**
 * Intake form field options and hormone reference ranges.
 */

export const CONDITIONS = [
  { value: 'none', label: 'None' },
  { value: 'pcos', label: 'PCOS' },
  { value: 'hypothyroid', label: 'Hypothyroidism' },
  { value: 'hyperthyroid', label: 'Hyperthyroidism' },
  { value: 'endometriosis', label: 'Endometriosis' },
  { value: 'fibroids', label: 'Uterine Fibroids' },
  { value: 'diminished_ovarian_reserve', label: 'Diminished Ovarian Reserve' },
  { value: 'pof', label: 'Primary Ovarian Insufficiency' },
  { value: 'amenorrhea', label: 'Amenorrhea' },
  { value: 'luteal_phase_defect', label: 'Luteal Phase Defect' },
  { value: 'other', label: 'Other' },
];

export const CYCLE_REGULARITY = [
  { value: 'regular', label: 'Regular (24-35 days)' },
  { value: 'irregular', label: 'Irregular (varies by 7+ days)' },
  { value: 'long', label: 'Long cycles (35+ days)' },
  { value: 'short', label: 'Short cycles (under 24 days)' },
  { value: 'absent', label: 'Absent (amenorrhea)' },
  { value: 'unsure', label: 'Not sure' },
];

export const TTC_DURATION = [
  { value: 'just_started', label: 'Just started' },
  { value: '1_3_months', label: '1-3 months' },
  { value: '4_6_months', label: '4-6 months' },
  { value: '7_12_months', label: '7-12 months' },
  { value: '1_2_years', label: '1-2 years' },
  { value: '2_plus_years', label: '2+ years' },
];

export const PREGNANCY_HISTORY = [
  { value: 'none', label: 'No prior pregnancies' },
  { value: 'live_birth', label: 'Prior live birth(s)' },
  { value: 'miscarriage', label: 'Prior miscarriage(s)' },
  { value: 'ectopic', label: 'Prior ectopic pregnancy' },
  { value: 'chemical', label: 'Prior chemical pregnancy' },
  { value: 'stillbirth', label: 'Prior stillbirth' },
];

/**
 * Inito hormone reference context.
 * NOTE: These are URINE metabolite ranges, NOT serum values.
 * Inito does not publish official reference ranges; these are
 * approximate patterns observed in the user community.
 */
export const HORMONE_INFO = {
  E3G: {
    name: 'Estrone-3-glucuronide',
    unit: 'ng/ml',
    description: 'Urine metabolite of estradiol. Rises before ovulation as follicles mature.',
    note: 'Not directly comparable to serum estradiol (pg/mL).',
  },
  betaLH: {
    name: 'Beta LH',
    unit: 'mIU/ml',
    description: 'Beta subunit of luteinizing hormone. Surges to trigger ovulation.',
    note: 'Inito measures alpha and beta LH separately, unlike standard OPKs.',
  },
  alphaLH: {
    name: 'Alpha LH',
    unit: 'mIU/ml',
    description: 'Alpha subunit shared with FSH, TSH, and hCG. Less specific than beta LH.',
    note: 'Can cross-react with hCG in early pregnancy.',
  },
  PdG: {
    name: 'Pregnanediol glucuronide',
    unit: 'ug/ml',
    description: 'Urine metabolite of progesterone. Rises after ovulation to confirm it occurred.',
    note: 'Low PdG on Inito does NOT necessarily mean low serum progesterone.',
  },
  FSH: {
    name: 'Follicle-stimulating hormone',
    unit: 'mIU/ml',
    description: 'Stimulates follicle growth. Urine FSH is less commonly tracked.',
    note: 'Not equivalent to Day 3 serum FSH blood test.',
  },
};

/**
 * Fertility status labels used by Inito.
 */
export const FERTILITY_STATUSES = {
  Low: {
    color: '#94a3b8',
    description: 'Fertility is low. Hormones at baseline levels.',
  },
  High: {
    color: '#22c55e',
    description: 'E3G is rising — follicle is maturing. Fertile window is opening.',
  },
  Peak: {
    color: '#a855f7',
    description: 'LH surge detected. Ovulation may occur within 12-36 hours.',
  },
  'PdG Rise': {
    color: '#14b8a6',
    description: 'PdG is rising post-ovulation, suggesting ovulation has occurred.',
  },
};
