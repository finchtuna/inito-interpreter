import { NextResponse } from 'next/server';
import { analyzeChart } from '@/lib/claude';

// Allow large payloads (base64 images from PDF pages)
export const maxDuration = 60; // seconds (Vercel Pro); free tier caps at 10s

export async function POST(request) {
  try {
    const body = await request.json();
    const { chartImageBase64, dataTableBase64, intakeData } = body;

    if (!chartImageBase64) {
      return NextResponse.json(
        { error: 'Chart image is required' },
        { status: 400 },
      );
    }

    if (!intakeData) {
      return NextResponse.json(
        { error: 'Intake data is required' },
        { status: 400 },
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'API key not configured. Please set ANTHROPIC_API_KEY.' },
        { status: 500 },
      );
    }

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
          : 'An error occurred while analyzing your chart. Please try again.';

    return NextResponse.json(
      { error: message },
      { status: err?.status || 500 },
    );
  }
}
