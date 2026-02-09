import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:pb-28 sm:pt-24">
      {/* Subtle gradient background */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-secondary/60 via-background to-background" />
      <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="mx-auto max-w-3xl text-center">
        {/* Credential badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-medium text-secondary-foreground">
          <Sparkles className="h-4 w-4" />
          Created by a Women&apos;s Health Pharmacist
        </div>

        <h1 className="mb-6 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Understand Your{' '}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Inito Chart
          </span>
        </h1>

        <p className="mx-auto mb-10 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground sm:text-xl">
          Upload your Inito hormone chart and health profile to receive a personalized,
          pharmacist-guided analysis. Get the{' '}
          <strong className="font-semibold text-foreground">full picture</strong> — not just a
          snippet from a Facebook comment.
        </p>

        <Link href="/analyze">
          <Button size="lg" className="h-13 rounded-full px-10 text-lg shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30">
            Analyze My Chart
          </Button>
        </Link>

        <p className="mt-6 text-sm text-muted-foreground">
          Free for your first cycle analysis
        </p>
      </div>
    </section>
  );
}
