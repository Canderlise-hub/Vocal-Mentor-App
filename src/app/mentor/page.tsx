
'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/vocal-mentor/Header';
import { ChatDisplay, type ChatMessage } from '@/components/vocal-mentor/ChatDisplay';
import { AudioInput } from '@/components/vocal-mentor/AudioInput';
import { getAiFeedback } from '@/app/actions';
import { useToast } from '@/components/ui/toast';
import { useRouter } from 'next/navigation';

export default function MentorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<{name: string, musicType: string} | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    try {
      const storedDetails = localStorage.getItem('vocalMentorUserDetails');
      if (storedDetails) {
        const parsedDetails = JSON.parse(storedDetails);
        setUserDetails(parsedDetails);
        setMessages([
          {
            role: 'assistant',
            content: [`Welcome, ${parsedDetails.name}! I’m excited to hear your ${parsedDetails.musicType}. Whenever you’re ready, record a raga or any song of your choice — and I’ll be listening closely to give you thoughtful feedback.`],
          },
        ]);
        // Do not clear details, keep them for the session
      } else {
        router.push('/start');
      }
    } catch (error) {
        console.error("Failed to parse user details from localStorage", error);
        router.push('/start');
    }
  }, [router]);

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

  const handleAudioSubmit = async (audioDataUri: string) => {
    if (!userDetails) {
        setError('Your user details are missing. Redirecting you to the start page.');
        router.push('/start');
        return;
    }
    setIsLoading(true);
    const userMessage: ChatMessage = { role: 'user', content: audioDataUri };
    setMessages((prev) => [...prev, userMessage, { role: 'loading', content: '...' }]);

    const result = await getAiFeedback({ 
        audioDataUri,
        ...userDetails
    });
    
    setMessages((prev) => {
      let newMessages = prev.filter(msg => msg.role !== 'loading'); // remove loading message
      if (result.success && result.feedback) {
        if (result.languageMismatch) {
            newMessages = newMessages.filter(msg => msg.role !== 'user'); // remove user message if lang mismatch
        }
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: result.feedback,
          score: result.score,
          strengths: result.strengths,
          weaknesses: result.weaknesses,
        };
        return [...newMessages, assistantMessage];
      } else {
        setError(result.error || 'Something went wrong. Try again in a bit.');
        return newMessages.filter(msg => msg.role !== 'user'); // remove user message on failure
      }
    });

    setIsLoading(false);
  };

  if (!userDetails) {
    // Render a loading state or null while redirecting
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#a93c8d33,transparent)]"></div>
      </div>
      <Header />
      <main className="flex-1 flex flex-col min-h-0">
          <ChatDisplay messages={messages} />
          <div className="sticky bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent">
             <div className="max-w-3xl mx-auto px-4 pb-4">
                <AudioInput isLoading={isLoading} onAudioSubmit={handleAudioSubmit} />
             </div>
          </div>
      </main>
    </div>
  );
}
