
'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/vocal-mentor/Header';
import { ChatDisplay, type ChatMessage } from '@/components/vocal-mentor/ChatDisplay';
import { AudioInput } from '@/components/vocal-mentor/AudioInput';
import { getAiFeedback, getPracticeExercise } from '@/app/actions';
import { useToast } from '@/components/ui/toast';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Loader2, LogOut, History } from 'lucide-react';
import type { GenerateExerciseOutput } from '@/ai/flows/generate-exercise';
import Link from 'next/link';

export default function MentorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<{name: string, musicType: string} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPractice, setCurrentPractice] = useState<GenerateExerciseOutput | null>(null);
  const [isPracticeMode, setIsPracticeMode] = useState(false);

  const { toast } = useToast();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      const storedDetails = localStorage.getItem('vocalMentorUserDetails');
      if (storedDetails) {
        const parsedDetails = JSON.parse(storedDetails);
        const finalDetails = {
          name: user.displayName || parsedDetails.name,
          musicType: parsedDetails.musicType,
        };
        setUserDetails(finalDetails);
        setMessages([
          {
            role: 'assistant',
            content: [`Welcome, ${finalDetails.name}! I’m excited to hear your ${finalDetails.musicType} singing. Whenever you’re ready, record a raga or any song of your choice — and I’ll be listening closely to give you thoughtful feedback.`],
          },
        ]);
      } else {
        router.push('/start');
      }
    } catch (error) {
        console.error("Failed to parse user details from localStorage", error);
        router.push('/start');
    }
  }, [router, user, authLoading]);

  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Yikes, an Error!',
        description: error,
      });
      setError(null); // Reset error after showing toast
    }
  }, [error, toast]);
  
  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('vocalMentorUserDetails');
    router.push('/');
  };

  const handleAudioSubmit = async (audioDataUri: string) => {
    if (!userDetails) {
        setError('Your user details are missing. Redirecting you to the start page.');
        router.push('/start');
        return;
    }
    setIsLoading(true);
    const userMessage: ChatMessage = { role: 'user', content: audioDataUri };
    setMessages((prev) => [...prev, userMessage, { role: 'loading', content: '...' }]);

    // For now, all audio submissions go to the main feedback flow.
    // In a more advanced version, we could have a separate flow for analyzing exercise attempts.
    const result = await getAiFeedback({ 
        audioDataUri,
        ...userDetails,
        isPracticeAttempt: isPracticeMode, // Let the backend know if this is a practice attempt
    });
    
    setMessages((prev) => {
      const newMessages = prev.filter(msg => msg.role !== 'loading'); // remove loading message
      if (result.success && result.feedback) {
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: result.feedback,
          score: result.score,
          strengths: result.strengths,
          weaknesses: result.weaknesses,
          singingDetected: result.singingDetected,
          pitchSummary: result.pitchSummary,
          pitchAnalysis: result.pitchAnalysis,
          musicType: userDetails.musicType, // Pass music type for practice button
        };
        return [...newMessages, assistantMessage];
      } else {
        setError(result.error || 'Something went wrong. Try again in a bit.');
        return newMessages.filter(msg => msg.role !== 'user'); // remove user message on failure
      }
    });

    setIsLoading(false);
    setIsPracticeMode(false); // Always exit practice mode after any submission
  };

  const onStartPractice = async (weaknesses: string, musicType: string) => {
    setIsLoading(true);
     setMessages((prev) => [...prev, { role: 'loading', content: 'Generating exercise...' }]);

    const result = await getPracticeExercise({ weaknesses, musicType });

     setMessages((prev) => prev.filter(msg => msg.role !== 'loading'));
    
    if (result.success) {
      setCurrentPractice(result);
      setIsPracticeMode(true); // Enter practice mode
      const exerciseMessage: ChatMessage = {
        role: 'assistant',
        isPractice: true,
        content: result.exercise.mentorIntro,
        exercise: result.exercise,
        audioDataUri: result.audioDataUri,
      }
      setMessages((prev) => [...prev, exerciseMessage]);

    } else {
      setError(result.error || 'Could not generate an exercise.');
    }
    setIsLoading(false);
  }

  if (authLoading || !userDetails) {
    return (
       <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
       </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#a93c8d33,transparent)]"></div>
      </div>
      <Header>
        <div className="flex items-center gap-2">
            <Button asChild variant="ghost">
              <Link href="/history"><History className="mr-2"/> History</Link>
            </Button>
            <Button onClick={handleLogout} variant="ghost">
                <LogOut className="mr-2"/> Sign Out
            </Button>
        </div>
      </Header>
      <main className="flex-1 flex flex-col min-h-0">
          <ChatDisplay messages={messages} onStartPractice={onStartPractice} />
          <div className="sticky bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent">
             <div className="max-w-3xl mx-auto px-4 pb-4">
                <AudioInput isLoading={isLoading} onAudioSubmit={handleAudioSubmit} isPracticeMode={isPracticeMode} />
             </div>
          </div>
      </main>
    </div>
  );
}
