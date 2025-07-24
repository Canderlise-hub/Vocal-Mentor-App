import { Waves } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  return (
    <header className="p-4 relative z-10">
      <div className="max-w-3xl mx-auto flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3 group">
          <Waves className="h-8 w-8 text-primary group-hover:scale-110 transition-transform" />
          <h1 className="text-2xl font-bold font-headline">Vocal Mentor</h1>
        </Link>
      </div>
    </header>
  );
}
