import { Card, CardContent } from '@/components/ui/card';
import { ClipboardList, FileUp, BarChart3 } from 'lucide-react';

const steps = [
  {
    step: '1',
    title: 'Complete Your Profile',
    description:
      'Fill in your health history so we can understand the full picture — not just a single chart.',
    icon: ClipboardList,
  },
  {
    step: '2',
    title: 'Upload Your Inito PDF',
    description:
      'Export your chart from the Inito app as a PDF and upload it here. We read every data point.',
    icon: FileUp,
  },
  {
    step: '3',
    title: 'Get Your Report',
    description:
      'Receive a personalized hormone analysis with clear explanations, limitations, and next steps.',
    icon: BarChart3,
  },
];

export default function HowItWorks() {
  return (
    <section className="px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">How It Works</h2>
          <p className="mx-auto max-w-lg text-muted-foreground">
            Three simple steps to a comprehensive hormone analysis
          </p>
        </div>

        <div className="grid gap-6 sm:gap-8 md:grid-cols-3">
          {steps.map((item) => (
            <Card
              key={item.step}
              className="relative border-transparent bg-secondary/40 text-center transition-colors hover:border-primary/20 hover:bg-secondary/60"
            >
              <CardContent className="px-6 pb-8 pt-8">
                {/* Step number */}
                <div className="absolute -top-4 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {item.step}
                </div>

                {/* Icon */}
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                  <item.icon className="h-7 w-7 text-primary" />
                </div>

                <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
