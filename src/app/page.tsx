
'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Mic } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 -z-20 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

      {/* Aurora Lights Animation */}
      <div className="aurora-container">
        <div className="aurora-dot"></div>
        <div className="aurora-dot"></div>
        <div className="aurora-dot"></div>
        <div className="aurora-dot"></div>
      </div>

      <header className="fixed top-0 left-0 right-0 z-50 bg-transparent backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Mic className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold font-headline">Vocal Mentor</h1>
            </div>
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 transition-opacity">
              <Link href="/start">Get Feedback</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center text-center p-4">
        <div className="relative max-w-5xl mx-auto">
          <div className="relative z-10 space-y-8">
            <div className="inline-block bg-secondary rounded-full px-4 py-2 text-sm animate-fade-in-down">
              <span className="font-semibold text-primary">AI-Powered</span> Vocal Feedback
            </div>
            <h2 className="text-5xl md:text-8xl font-extrabold font-headline leading-tight animate-fade-in-up tracking-tighter">
              Find Your <span className="text-gradient">Voice.</span>
            </h2>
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

      <footer className="p-4 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} Vocal Mentor. Drop the mic.</p>
      </footer>

      <style jsx>{`
        .text-gradient {
          background: linear-gradient(45deg, hsl(var(--primary)), hsl(var(--accent)));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .aurora-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: -10;
          overflow: hidden;
          pointer-events: none;
        }

        .aurora-dot {
          position: absolute;
          border-radius: 50%;
          opacity: 0;
          will-change: transform, opacity;
        }

        .aurora-dot:nth-child(1) {
          top: 10%;
          left: 15%;
          width: 300px;
          height: 300px;
          background-color: hsla(var(--primary), 0.3);
          animation: aurora 15s infinite alternate ease-in-out;
        }

        .aurora-dot:nth-child(2) {
          top: 40%;
          left: 60%;
          width: 400px;
          height: 400px;
          background-color: hsla(var(--accent), 0.3);
          animation: aurora 18s infinite alternate ease-in-out -4s;
        }
        
        .aurora-dot:nth-child(3) {
          top: 70%;
          left: 20%;
          width: 250px;
          height: 250px;
          background-color: hsla(var(--primary), 0.2);
          animation: aurora 20s infinite alternate ease-in-out -8s;
        }
        
        .aurora-dot:nth-child(4) {
          top: 5%;
          left: 80%;
          width: 200px;
          height: 200px;
          background-color: hsla(var(--accent), 0.2);
          animation: aurora 22s infinite alternate ease-in-out -12s;
        }

        @keyframes aurora {
          0% { transform: translate(0, 0) scale(1) rotate(0deg); opacity: 0.1; filter: blur(20px); }
          50% { transform: translate(100px, -50px) scale(1.5) rotate(180deg); opacity: 0.4; filter: blur(40px); }
          100% { transform: translate(-100px, 50px) scale(1) rotate(360deg); opacity: 0.1; filter: blur(20px); }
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
