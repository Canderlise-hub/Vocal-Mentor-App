
'use client';

import { useState } from 'react';
import { Header } from '@/components/vocal-mentor/Header';
import { ChatDisplay, type ChatMessage } from '@/components/vocal-mentor/ChatDisplay';
import { AudioInput } from '@/components/vocal-mentor/AudioInput';
import { getAiFeedback } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const welcomeMessage: ChatMessage = {
    role: 'assistant',
    content: "Alright, let's hear what you've got. Record your performance or upload an audio file. I'll give you my professional, unvarnished opinion.",
    strengths: "I'll be listening for what you do well.",
    weaknesses: "And I'll identify where you can improve.",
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
    <div className="flex flex-col h-screen bg-background overflow-hidden">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#31025933,transparent)]"></div>
        <div className="absolute -top-40 -left-40 w-72 h-72 bg-primary/30 rounded-full filter blur-3xl opacity-40 animate-blob"></div>
        <div className="absolute -bottom-40 -right-40 w-72 h-72 bg-fuchsia-500/30 rounded-full filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-20 -left-20 w-56 h-56 bg-purple-500/30 rounded-full filter blur-3xl opacity-40 animate-blob animation-delay-4000"></div>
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
      `}</style>
    </div>
  );
}
