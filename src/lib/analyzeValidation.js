import {
  CONDITIONS,
  CYCLE_REGULARITY,
  TTC_DURATION,
  PREGNANCY_HISTORY,
} from '@/lib/constants';

const MAX_TEXT = {
  name: 80,
  short: 120,
  medium: 500,
  long: 1500,
};

const BASE64_RE = /^[A-Za-z0-9+/=]+$/;

const ALLOWED_CONDITIONS = new Set(CONDITIONS.map((item) => item.value));
const ALLOWED_REGULARITY = new Set(CYCLE_REGULARITY.map((item) => item.value));
const ALLOWED_TTC = new Set(TTC_DURATION.map((item) => item.value));
const ALLOWED_PREGNANCY = new Set(PREGNANCY_HISTORY.map((item) => item.value));

function ValidationError(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

function trimText(value, max, fieldName) {
  if (value == null) return '';
  if (typeof value !== 'string') {
    throw ValidationError(`${fieldName} must be a string`);
  }
  const trimmed = value.trim();
  if (trimmed.length > max) {
    throw ValidationError(`${fieldName} is too long`);
  }
  return trimmed;
}

function parseOptionalNumber(value, min, max, fieldName) {
  if (value == null || value === '') return '';
  if (typeof value !== 'string' && typeof value !== 'number') {
    throw ValidationError(`${fieldName} must be numeric`);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw ValidationError(`${fieldName} must be numeric`);
  }
  if (parsed < min || parsed > max) {
    throw ValidationError(`${fieldName} is out of range`);
  }
  return String(value).trim();
}

function parseRequiredNumber(value, min, max, fieldName) {
  if (value == null || value === '') {
    throw ValidationError(`${fieldName} is required`);
  }
  return parseOptionalNumber(value, min, max, fieldName);
}

function parseEnum(value, allowed, fieldName, required = false) {
  if (value == null || value === '') {
    if (required) throw ValidationError(`${fieldName} is required`);
    return '';
  }
  if (typeof value !== 'string') throw ValidationError(`${fieldName} must be a string`);
  if (!allowed.has(value)) throw ValidationError(`${fieldName} has an invalid value`);
  return value;
}

function parseDate(value, fieldName, required = false) {
  if (!value) {
    if (required) throw ValidationError(`${fieldName} is required`);
    return '';
  }
  if (typeof value !== 'string') throw ValidationError(`${fieldName} must be a date string`);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw ValidationError(`${fieldName} must be a valid date`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  if (date > now) throw ValidationError(`${fieldName} cannot be in the future`);
  return value;
}

function parseStringArray(value, allowed, fieldName) {
  if (value == null) return [];
  if (!Array.isArray(value)) throw ValidationError(`${fieldName} must be an array`);
  const normalized = [...new Set(value)];
  for (const item of normalized) {
    if (typeof item !== 'string' || !allowed.has(item)) {
      throw ValidationError(`${fieldName} has an invalid value`);
    }
  }
  return normalized;
}

function validateBase64Image(value, fieldName, maxBytes) {
  if (value == null || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    throw ValidationError(`${fieldName} must be a base64 string`);
  }
  if (!BASE64_RE.test(value)) {
    throw ValidationError(`${fieldName} is not valid base64`);
  }
  const bytes = Buffer.byteLength(value, 'base64');
  if (!Number.isFinite(bytes) || bytes <= 0) {
    throw ValidationError(`${fieldName} is empty`);
  }
  if (bytes > maxBytes) {
    throw ValidationError(`${fieldName} is too large`);
  }
  return value;
}

export function validateAnalyzePayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw ValidationError('Request body must be a JSON object');
  }

  const chartImageBase64 = validateBase64Image(
    body.chartImageBase64,
    'chartImageBase64',
    6 * 1024 * 1024,
  );
  if (!chartImageBase64) {
    throw ValidationError('Chart image is required');
  }

  const dataTableBase64 = validateBase64Image(
    body.dataTableBase64,
    'dataTableBase64',
    6 * 1024 * 1024,
  );

  if (!body.intakeData || typeof body.intakeData !== 'object' || Array.isArray(body.intakeData)) {
    throw ValidationError('intakeData is required');
  }
  const form = body.intakeData;

  const conditions = parseStringArray(form.conditions, ALLOWED_CONDITIONS, 'conditions');
  const pregnancyHistory = parseStringArray(
    form.pregnancyHistory,
    ALLOWED_PREGNANCY,
    'pregnancyHistory',
  );

  const cycleLength = parseOptionalNumber(form.cycleLength, 15, 90, 'cycleLength');
  const age = parseRequiredNumber(form.age, 14, 60, 'age');
  const name = trimText(form.name, MAX_TEXT.name, 'name');
  if (!name) throw ValidationError('name is required');

  const primaryConcern = trimText(form.primaryConcern, MAX_TEXT.long, 'primaryConcern');
  if (!primaryConcern) throw ValidationError('primaryConcern is required');

  const validated = {
    name,
    age,
    height: trimText(form.height, MAX_TEXT.short, 'height'),
    weight: trimText(form.weight, MAX_TEXT.short, 'weight'),
    cycleLength,
    cycleRegularity: parseEnum(
      form.cycleRegularity,
      ALLOWED_REGULARITY,
      'cycleRegularity',
      true,
    ),
    lmpDate: parseDate(form.lmpDate, 'lmpDate', true),
    ttcDuration: parseEnum(form.ttcDuration, ALLOWED_TTC, 'ttcDuration', true),
    conditions,
    conditionsOther: trimText(form.conditionsOther, MAX_TEXT.medium, 'conditionsOther'),
    medications: trimText(form.medications, MAX_TEXT.long, 'medications'),
    pregnancyHistory,
    labAMH: parseOptionalNumber(form.labAMH, 0, 25, 'labAMH'),
    labTSH: parseOptionalNumber(form.labTSH, 0, 25, 'labTSH'),
    labProgesterone: parseOptionalNumber(form.labProgesterone, 0, 80, 'labProgesterone'),
    primaryConcern,
  };

  if (validated.conditions.includes('other') && !validated.conditionsOther) {
    throw ValidationError('conditionsOther is required when condition is "other"');
  }

  return {
    chartImageBase64,
    dataTableBase64,
    intakeData: validated,
  };
}
