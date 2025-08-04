
'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/vocal-mentor/Header';
import { ChatDisplay, type ChatMessage } from '@/components/vocal-mentor/ChatDisplay';
import { AudioInput } from '@/components/vocal-mentor/AudioInput';
import { getAiFeedback } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function MentorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<{name: string, language: string, musicType: string} | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    try {
      const storedDetails = localStorage.getItem('vocalMentorUserDetails');
      if (storedDetails) {
        const parsedDetails = JSON.parse(storedDetails);
        setUserDetails(parsedDetails);
        const welcomeMessage: ChatMessage = {
          role: 'assistant',
          content: [`Welcome, ${parsedDetails.name}! I see you're ready to sing some ${parsedDetails.musicType} in ${parsedDetails.language}. I am ready to listen. Please record a raga or any song you like.`],
        };
        setMessages([welcomeMessage]);
      } else {
        // if no details, redirect to start page
        router.push('/start');
      }
    } catch (error) {
        console.error("Failed to parse user details from localStorage", error);
        router.push('/start');
    }
  }, [router]);
  
  const handleAudioSubmit = async (audioDataUri: string) => {
    if (!userDetails) {
        toast({
            variant: 'destructive',
            title: 'Oh no!',
            description: 'Your user details are missing. Redirecting you to the start page.',
        });
        router.push('/start');
        return;
    }
    setIsLoading(true);
    const userMessage: ChatMessage = { role: 'user', content: audioDataUri };
    const loadingMessage: ChatMessage = { role: 'loading', content: '...' };

    setMessages(prev => [...prev, userMessage, loadingMessage]);

    const result = await getAiFeedback({ 
        audioDataUri,
        ...userDetails
    });
    
    setMessages(prev => prev.slice(0, -1)); // remove loading message

    if (result.success && result.feedback) {
       // if language mismatched, dont show the user's last message
      if (result.languageMismatch) {
        setMessages(prev => prev.slice(0, -1));
      }
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: result.feedback,
        score: result.score,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
      };
      setMessages(prev => [...prev, assistantMessage]);
    } else {
        // remove user message on failure
        setMessages(prev => prev.slice(0, -1)); 
        toast({
            variant: 'destructive',
            title: 'Yikes, an Error!',
            description: result.error || 'Something went wrong. Try again in a bit.',
        });
    }
    
    setIsLoading(false);
  };

  if (!userDetails) {
    // Render a loading state or null while redirecting
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#31025933,transparent)]"></div>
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
