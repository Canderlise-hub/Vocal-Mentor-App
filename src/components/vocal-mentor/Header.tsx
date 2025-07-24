import { Music } from 'lucide-react';

export function Header() {
  return (
    <header className="p-4 border-b">
      <div className="max-w-4xl mx-auto flex items-center gap-3">
        <Music className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold font-headline">Vocal Mentor</h1>
      </div>
    </header>
  );
}
