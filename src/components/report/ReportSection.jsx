'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronDown } from 'lucide-react';

/**
 * Renders a single collapsible report section.
 *
 * @param {Object} props
 * @param {import('lucide-react').LucideIcon} props.icon - Lucide icon component
 * @param {string} props.title - Section heading
 * @param {string} props.content - Section body text (may contain newlines)
 * @param {boolean} [props.defaultOpen=true] - Whether expanded by default
 * @param {'default'|'warning'|'accent'} [props.variant='default'] - Visual variant
 */
export default function ReportSection({
  icon: Icon,
  title,
  content,
  defaultOpen = true,
  variant = 'default',
}) {
  const [open, setOpen] = useState(defaultOpen);

  if (!content) return null;

  const variantStyles = {
    default: 'border-border',
    warning: 'border-destructive/20 bg-destructive/[0.02]',
    accent: 'border-accent/30 bg-accent/[0.03]',
  };

  const iconStyles = {
    default: 'text-primary',
    warning: 'text-destructive',
    accent: 'text-accent',
  };

  // Split content into paragraphs on double-newlines; preserve single newlines within paragraphs
  const paragraphs = content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <Card className={variantStyles[variant]}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left sm:px-6"
        aria-expanded={open}
      >
        <Icon className={`h-5 w-5 shrink-0 ${iconStyles[variant]}`} />
        <span className="flex-1 text-base font-semibold">{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <CardContent className="px-5 pb-5 pt-0 sm:px-6 sm:pb-6">
          <div className="space-y-3 pl-8">
            {paragraphs.map((paragraph, i) => (
              <p key={i} className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
