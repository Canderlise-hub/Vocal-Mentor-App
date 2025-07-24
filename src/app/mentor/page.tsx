
'use client';

import { useState } from 'react';
import { Header } from '@/components/vocal-mentor/Header';
import { ChatDisplay, type ChatMessage } from '@/components/vocal-mentor/ChatDisplay';
import { AudioInput } from '@/components/vocal-mentor/AudioInput';
import { getAiFeedback } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const welcomeMessage: ChatMessage = {
    role: 'assistant',
    content: "Alright, lay it on me. Record your track or upload a file. I'll tell you if it's fire... or if it's a dumpster fire.",
    strengths: "Let's see if you've got the sauce.",
    weaknesses: "Don't be shy, I'm here to help you glow up.",
};

export default function MentorPage() {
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
            title: 'Yikes, an Error!',
            description: result.error || 'Something went wrong. Try again in a bit.',
        });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen bg-background bg-grid-white/[0.05]">
      <Header />
      <main className="flex-1 flex flex-col min-h-0">
          <ChatDisplay messages={messages} />
          <div className="sticky bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent">
             <div className="max-w-3xl mx-auto px-4 pb-4">
                <AudioInput isLoading={isLoading} onAudioSubmit={handleAudioSubmit} />
             </div>
          </div>
      </main>
      <style jsx>{`
        .bg-grid-white\/\[0\.05\] {
          background-image: linear-gradient(white 1px, transparent 1px), linear-gradient(to right, white 1px, transparent 1px);
          background-size: 4rem 4rem;
          background-position: center center;
          background-color: hsl(var(--background));
        }
      `}</style>
    </div>
  );
}
