import { Mic } from 'lucide-react';
import Link from 'next/link';

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="p-4 relative z-10">
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <Mic className="h-8 w-8 text-primary group-hover:scale-110 transition-transform" />
          <h1 className="text-2xl font-bold font-headline">Vocal Mentor</h1>
        </Link>
        <div>
            {children}
        </div>
      </div>
    </header>
  );
}
