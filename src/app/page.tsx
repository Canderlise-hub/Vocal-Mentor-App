
'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Mic } from 'lucide-react';
import Link from 'next/link';
import { TypewriterEffect } from '@/components/vocal-mentor/TypewriterEffect';

export default function LandingPage() {
  const words = [
    {
      text: "Find",
      className: "text-foreground",
    },
    {
      text: "Your",
      className: "text-foreground",
    },
    {
      text: "Voice.",
      className: "text-accent",
    },
  ];

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
        <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
            <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,hsl(var(--primary)/.15),transparent)]"></div>
        </div>

      <header className="fixed top-0 left-0 right-0 z-50 bg-transparent backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Mic className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold font-headline text-foreground">Vocal Mentor</h1>
            </div>
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 transition-opacity">
              <Link href="/start">Get Feedback</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center p-4 relative z-10">
        <div className="relative max-w-5xl mx-auto">
          <div className="relative z-10 space-y-8">
            <div className="inline-block bg-secondary rounded-full px-4 py-2 text-sm animate-fade-in-down text-foreground">
              <span className="font-semibold text-primary">AI-Powered</span> Vocal Feedback
            </div>
            
            <TypewriterEffect words={words} className="text-6xl md:text-8xl font-extrabold font-headline leading-tight tracking-tighter" />

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in-up animation-delay-300">
              Drop a track or record on the spot. Get instant, expert AI feedback. Level up your vocals, no cap.
            </p>
            <div className="animate-fade-in-up animation-delay-600">
              <Button size="lg" asChild className="rounded-full text-lg font-semibold shadow-lg shadow-primary/20 hover:scale-105 transition-transform duration-300 bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="/start">
                  Start Free Session
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <footer className="p-4 text-center text-muted-foreground text-sm relative z-10">
        <p>&copy; {new Date().getFullYear()} Vocal Mentor. Drop the mic.</p>
      </footer>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.8s ease-out both;
        }

        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-down {
            animation: fade-in-down 0.8s ease-out both;
        }

        .animation-delay-300 {
            animation-delay: 0.3s;
        }
        .animation-delay-600 {
            animation-delay: 0.6s;
        }
      `}</style>
    </div>
  );
}
