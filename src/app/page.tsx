'use client';

import { useState } from 'react';
import { Header } from '@/components/vocal-mentor/Header';
import { ChatDisplay, type ChatMessage } from '@/components/vocal-mentor/ChatDisplay';
import { AudioInput } from '@/components/vocal-mentor/AudioInput';
import { getAiFeedback } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const welcomeMessage: ChatMessage = {
    role: 'assistant',
    content: "Vanakkam! I am here to listen to your singing. Please record yourself or upload an audio file, and I will offer my humble feedback to help you on your musical journey.",
    strengths: "Ready to discover them!",
    weaknesses: "Let's work on them together.",
};

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const handleAudioSubmit = async (audioDataUri: string) => {
    setIsLoading(true);
    const userMessage: ChatMessage = { role: 'user', content: audioDataUri };
    const loadingMessage: ChatMessage = { role: 'loading', content: '...' };

    setMessages(prev => [...prev, userMessage, loadingMessage]);

    const result = await getAiFeedback({ audioDataUri });
    
    setMessages(prev => prev.slice(0, -1)); // remove loading message

    if (result.success && result.feedback) {
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: result.feedback,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
      };
      setMessages(prev => [...prev, assistantMessage]);
    } else {
        // remove user message on failure
        setMessages(prev => prev.slice(0, -1)); 
        toast({
            variant: 'destructive',
            title: 'Error',
            description: result.error || 'Failed to get feedback. Please try again later.',
        });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="flex-1 flex flex-col min-h-0">
          <ChatDisplay messages={messages} />
          <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm">
             <div className="max-w-4xl mx-auto">
                <AudioInput isLoading={isLoading} onAudioSubmit={handleAudioSubmit} />
             </div>
          </div>
      </main>
    </div>
  );
}
