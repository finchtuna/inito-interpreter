import { Card, CardContent } from '@/components/ui/card';
import { ShieldCheck } from 'lucide-react';

const disclaimers = [
  'This tool is for educational purposes only and does not constitute medical advice.',
  'Created by a licensed pharmacist specializing in women\u2019s health.',
  'Always consult your healthcare provider before making medical decisions.',
  'Inito measures urine metabolites, not serum hormone levels. Results should be interpreted accordingly.',
];

export default function Disclaimer() {
  return (
    <section className="px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-2xl">
        <Card className="border-primary/20 bg-secondary/30">
          <CardContent className="px-6 pb-8 pt-8 sm:px-10">
            <div className="mb-5 flex items-center justify-center gap-3">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h3 className="text-lg font-semibold">Important Disclaimer</h3>
            </div>

            <ul className="space-y-3">
              {disclaimers.map((text, i) => (
                <li
                  key={i}
                  className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
                >
                  <span className="mt-1.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" />
                  {text}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
