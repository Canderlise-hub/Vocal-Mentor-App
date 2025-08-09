
'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Mic } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground overflow-hidden">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,hsl(var(--primary)/.15),transparent)]"></div>
      </div>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Mic className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold font-headline">Vocal Mentor</h1>
            </div>
            <Button asChild className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity">
              <Link href="/start">Get Feedback</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center text-center p-4">
        <div className="relative max-w-5xl mx-auto">
          <div className="absolute -top-40 -left-40 w-72 h-72 bg-primary/20 rounded-full filter blur-3xl opacity-40 animate-blob"></div>
          <div className="absolute -bottom-40 -right-40 w-72 h-72 bg-accent/20 rounded-full filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-20 -left-20 w-56 h-56 bg-primary/10 rounded-full filter blur-3xl opacity-40 animate-blob animation-delay-4000"></div>
          
          <div className="relative z-10 space-y-8">
            <div className="inline-block bg-secondary rounded-full px-4 py-2 text-sm animate-fade-in-down">
              <span className="font-semibold text-gradient">AI-Powered</span> Vocal Feedback
            </div>
            <h2 className="text-5xl md:text-8xl font-extrabold font-headline leading-tight animate-fade-in-up tracking-tighter">
              Find Your <span className="text-gradient">Voice.</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in-up animation-delay-300">
              Drop a track or record on the spot. Get instant, expert AI feedback. Level up your vocals, no cap.
            </p>
            <div className="animate-fade-in-up animation-delay-600">
              <Button size="lg" asChild className="rounded-full text-lg font-semibold shadow-lg shadow-primary/20 hover:scale-105 transition-transform duration-300 bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90">
                <Link href="/start">
                  Start Free Session
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <footer className="p-4 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} Vocal Mentor. Drop the mic.</p>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(40px, -60px) scale(1.2);
          }
          66% {
            transform: translate(-30px, 30px) scale(0.8);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 10s infinite;
        }
        .animation-delay-2000 {
            animation-delay: 2s;
        }
        .animation-delay-4000 {
            animation-delay: 4s;
        }
        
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
