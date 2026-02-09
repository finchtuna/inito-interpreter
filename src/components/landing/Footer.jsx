import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t px-4 py-8">
      <div className="mx-auto max-w-4xl text-center">
        <div className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
          <span>&copy; {new Date().getFullYear()} Inito Interpreter</span>
          <span className="text-border">|</span>
          <span className="inline-flex items-center gap-1">
            Made with <Heart className="h-3.5 w-3.5 fill-primary/40 text-primary" /> by a PharmD
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground/70">
          For educational purposes only. Not a substitute for medical advice.
        </p>
      </div>
    </footer>
  );
}
