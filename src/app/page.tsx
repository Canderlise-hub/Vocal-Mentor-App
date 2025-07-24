
'use client';

import { Button } from '@/components/ui/button';
import { Music, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="p-4 border-b">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Music className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold font-headline">Vocal Mentor</h1>
          </div>
          <Button asChild>
            <Link href="/mentor">Get Started</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center text-center p-4">
        <div className="relative max-w-4xl mx-auto">
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-primary/20 rounded-full filter blur-3xl opacity-50 animate-blob"></div>
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-accent/20 rounded-full filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
          
          <div className="relative z-10 space-y-6">
            <h2 className="text-5xl md:text-7xl font-bold font-headline leading-tight animate-fade-in-up">
              Unlock Your <span className="text-primary">True Voice.</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in-up animation-delay-300">
              Get instant, expert feedback on your singing from our AI-powered vocal coach. Stop guessing, start improving.
            </p>
            <div className="animate-fade-in-up animation-delay-600">
              <Button size="lg" asChild>
                <Link href="/mentor">
                  Start Your Session
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <footer className="p-4 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} Vocal Mentor. All Rights Reserved.</p>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
            animation-delay: 2s;
        }
        
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.8s both;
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
