import { NextResponse } from 'next/server';
import { analyzeChart } from '@/lib/claude';
import { validateAnalyzePayload } from '@/lib/analyzeValidation';

// Allow large payloads (base64 images from PDF pages)
export const maxDuration = 60; // seconds (Vercel Pro); free tier caps at 10s

const MAX_CONTENT_LENGTH_BYTES = 18 * 1024 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const requestBuckets = new Map();

function getClientIp(request) {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

function enforceSameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  const fetchSite = request.headers.get('sec-fetch-site');

  if (fetchSite && fetchSite === 'cross-site') {
    const err = new Error('Cross-site requests are not allowed');
    err.status = 403;
    throw err;
  }
  if (!origin || !host) return;

  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    const err = new Error('Invalid origin header');
    err.status = 403;
    throw err;
  }

  if (originHost !== host) {
    const err = new Error('Origin mismatch');
    err.status = 403;
    throw err;
  }
}

function enforceRateLimit(request) {
  if (requestBuckets.size > 5000) {
    const nowForPrune = Date.now();
    for (const [key, value] of requestBuckets.entries()) {
      if (nowForPrune - value.start > RATE_LIMIT_WINDOW_MS) {
        requestBuckets.delete(key);
      }
    }
  }

  const ip = getClientIp(request);
  const now = Date.now();
  const bucket = requestBuckets.get(ip);
  if (!bucket || now - bucket.start > RATE_LIMIT_WINDOW_MS) {
    requestBuckets.set(ip, { count: 1, start: now });
    return;
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    const err = new Error('Too many requests. Please try again later.');
    err.status = 429;
    throw err;
  }
  bucket.count += 1;
}

export async function POST(request) {
  try {
    enforceSameOrigin(request);
    enforceRateLimit(request);

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'API key not configured. Please set ANTHROPIC_API_KEY.' },
        { status: 500 },
      );
    }

    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (
        Number.isFinite(contentLength) &&
        contentLength > MAX_CONTENT_LENGTH_BYTES
      ) {
        return NextResponse.json(
          { error: 'Request payload is too large' },
          { status: 413 },
        );
      }
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 },
      );
    }

    const { chartImageBase64, dataTableBase64, intakeData } =
      validateAnalyzePayload(body);

    const report = await analyzeChart({
      chartImageBase64,
      dataTableBase64,
      intakeData,
    });

    return NextResponse.json({ report });
  } catch (err) {
    console.error('Analyze API error:', err);

    const message =
      err?.status === 401
        ? 'Invalid API key. Please check your ANTHROPIC_API_KEY.'
        : err?.status === 429
          ? 'Rate limited. Please wait a moment and try again.'
          : err?.status === 413
            ? 'The uploaded content is too large. Please use a smaller PDF.'
          : 'An error occurred while analyzing your chart. Please try again.';

    const safeStatus = [400, 401, 403, 413, 429].includes(err?.status)
      ? err.status
      : 500;

    return NextResponse.json(
      { error: err?.status === 400 || err?.status === 403 ? err.message : message },
      { status: safeStatus },
    );
  }
}
