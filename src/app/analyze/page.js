'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import IntakeSteps from '@/components/intake/IntakeSteps';
import IntakeForm from '@/components/intake/IntakeForm';
import PdfUploader from '@/components/upload/PdfUploader';
import ReportView from '@/components/report/ReportView';

export default function AnalyzePage() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(null);
  const [report, setReport] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleIntakeSubmit = (data) => {
    setFormData(data);
    setStep(1);
    scrollToTop();
  };

  const handleUpload = async ({ chartImageBase64, dataTableBase64 }) => {
    setIsAnalyzing(true);
    setError('');

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chartImageBase64,
          dataTableBase64,
          intakeData: formData,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setReport(data.report);
      setStep(2);
      scrollToTop();
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleBack = () => {
    if (isAnalyzing) return;
    if (step === 1) {
      setStep(0);
      setError('');
    } else if (step === 2) {
      setStep(1);
      setReport(null);
      setError('');
    }
    scrollToTop();
  };

  const handleStartOver = () => {
    setStep(0);
    setFormData(null);
    setReport(null);
    setError('');
    scrollToTop();
  };

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8 print:hidden">
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
            &larr; Back to Home
          </Link>
          <h1 className="mt-4 text-3xl font-bold">Analyze Your Chart</h1>
          <p className="mt-2 text-muted-foreground">
            Complete the steps below to get your personalized hormone analysis.
          </p>
        </div>

        {/* Step indicators */}
        <div className="mb-8 print:hidden">
          <IntakeSteps currentStep={step} />
        </div>

        {/* Step navigation (back button for steps 1+) */}
        {step > 0 && !isAnalyzing && (
          <div className="mb-4 print:hidden">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to {step === 1 ? 'Health Profile' : 'Upload'}
            </button>
          </div>
        )}

        {/* Step 0: Intake Form */}
        {step === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Your Health Profile</CardTitle>
              <p className="text-sm text-muted-foreground">
                Understanding your complete health picture is essential for an accurate analysis.
                This information stays private and is never stored.
              </p>
            </CardHeader>
            <CardContent>
              <IntakeForm onSubmit={handleIntakeSubmit} />
            </CardContent>
          </Card>
        )}

        {/* Step 1: Upload PDF */}
        {step === 1 && !isAnalyzing && (
          <Card>
            <CardHeader>
              <CardTitle>Step 2: Upload Your Inito Chart</CardTitle>
              <p className="text-sm text-muted-foreground">
                Upload either your exported Inito PDF or a clear screenshot from your phone.
                We&apos;ll analyze the hormone chart (and data table when available).
              </p>
            </CardHeader>
            <CardContent>
              <PdfUploader onUpload={handleUpload} isAnalyzing={isAnalyzing} />

              {/* API error */}
              {error && (
                <Card className="mt-6 border-destructive/30 bg-destructive/5">
                  <CardContent className="flex items-start gap-3 px-4 pb-3 pt-3">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                    <div>
                      <p className="text-sm font-medium text-destructive">{error}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        If the problem persists, try re-exporting your PDF from the Inito app.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        )}

        {/* Analyzing loading state */}
        {isAnalyzing && (
          <Card className="border-primary/20">
            <CardContent className="flex flex-col items-center gap-5 px-6 py-16">
              <div className="relative">
                <div className="h-16 w-16 rounded-full border-4 border-secondary" />
                <Loader2 className="absolute inset-0 h-16 w-16 animate-spin text-primary" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold">Analyzing Your Chart</h3>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Our pharmacist-guided AI is reviewing your hormone chart and health profile.
                  This typically takes 15-30 seconds.
                </p>
              </div>
              <div className="flex gap-1.5">
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Report */}
        {step === 2 && (
          <ReportView
            report={report}
            userName={formData?.name}
            onStartOver={handleStartOver}
          />
        )}
      </div>
    </main>
  );
}
