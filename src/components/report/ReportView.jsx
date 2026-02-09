'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ReportSection from './ReportSection';
import {
  BarChart3,
  Activity,
  Egg,
  CalendarHeart,
  Lightbulb,
  TriangleAlert,
  Stethoscope,
  Pill,
  ShieldCheck,
  Printer,
  RotateCcw,
} from 'lucide-react';

/**
 * Section configuration: maps report JSON keys to display props.
 * Order here determines display order.
 */
const SECTIONS = [
  {
    key: 'chartSummary',
    title: 'Chart Summary',
    icon: BarChart3,
    variant: 'default',
    defaultOpen: true,
  },
  {
    key: 'hormoneBreakdown',
    title: 'Hormone Breakdown',
    icon: Activity,
    variant: 'default',
    defaultOpen: true,
  },
  {
    key: 'ovulationAssessment',
    title: 'Ovulation Assessment',
    icon: Egg,
    variant: 'default',
    defaultOpen: true,
  },
  {
    key: 'fertilityWindow',
    title: 'Fertility Window',
    icon: CalendarHeart,
    variant: 'default',
    defaultOpen: true,
  },
  {
    key: 'personalizedInsights',
    title: 'Personalized Insights',
    icon: Lightbulb,
    variant: 'accent',
    defaultOpen: true,
  },
  {
    key: 'initoLimitations',
    title: 'Inito Limitations',
    icon: TriangleAlert,
    variant: 'warning',
    defaultOpen: false,
  },
  {
    key: 'whenToSeeDoctor',
    title: 'When to See Your Doctor',
    icon: Stethoscope,
    variant: 'warning',
    defaultOpen: true,
  },
  {
    key: 'pharmacistNotes',
    title: 'Pharmacist Notes',
    icon: Pill,
    variant: 'accent',
    defaultOpen: true,
  },
];

function DisclaimerBanner() {
  return (
    <Card className="border-primary/20 bg-secondary/30">
      <CardContent className="flex items-start gap-3 px-5 pb-4 pt-4 sm:px-6">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Disclaimer:</strong> This report is for{' '}
          <strong>educational purposes only</strong> and does not constitute medical advice. It was
          created by a tool built by a licensed pharmacist. Inito measures urine metabolites, not
          serum hormone levels. Always consult your healthcare provider before making medical
          decisions.
        </p>
      </CardContent>
    </Card>
  );
}

/**
 * Full report display.
 *
 * @param {Object} props
 * @param {Object} props.report - Report data from Claude API (8 section keys or `raw`)
 * @param {string} [props.userName] - User's first name for greeting
 * @param {Function} [props.onStartOver] - Callback to reset the entire flow
 */
export default function ReportView({ report, userName, onStartOver }) {
  if (!report) return null;

  const handlePrint = () => window.print();

  // Fallback: if JSON parsing failed, show raw text
  if (report.raw) {
    return (
      <div className="space-y-6">
        <DisclaimerBanner />
        <Card>
          <CardContent className="px-5 pb-6 pt-6 sm:px-6">
            <h3 className="mb-4 text-lg font-semibold">Your Analysis</h3>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {report.raw}
            </div>
          </CardContent>
        </Card>
        <DisclaimerBanner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      {userName && (
        <div className="text-center">
          <h2 className="text-xl font-semibold">
            {userName}&apos;s Cycle Analysis
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Personalized hormone report based on your Inito chart and health profile
          </p>
        </div>
      )}

      {/* Top disclaimer */}
      <DisclaimerBanner />

      {/* Report sections */}
      {SECTIONS.map((section) => (
        <ReportSection
          key={section.key}
          icon={section.icon}
          title={section.title}
          content={report[section.key]}
          defaultOpen={section.defaultOpen}
          variant={section.variant}
        />
      ))}

      {/* Bottom disclaimer */}
      <DisclaimerBanner />

      {/* Actions */}
      <div className="flex flex-col items-center gap-3 pt-2 print:hidden sm:flex-row sm:justify-center">
        <Button variant="outline" onClick={handlePrint} className="gap-2">
          <Printer className="h-4 w-4" />
          Print Report
        </Button>
        {onStartOver && (
          <Button variant="ghost" onClick={onStartOver} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Start New Analysis
          </Button>
        )}
      </div>

      {/* Encouragement to share with provider */}
      <Card className="border-accent/30 bg-accent/5">
        <CardContent className="px-5 pb-4 pt-4 text-center sm:px-6">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Share this report with your provider.</strong>{' '}
            This analysis is a great conversation starter for your next appointment with your
            OB/GYN or reproductive endocrinologist.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
